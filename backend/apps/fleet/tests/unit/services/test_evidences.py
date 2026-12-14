from datetime import date

import pytest

from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.db import IntegrityError
from django.utils import timezone

from apps.fleet import models
from apps.fleet.constants import EvidenceOwnerType
from apps.fleet.services.evidences import create_evidences


pytestmark = pytest.mark.django_db


# ============================================================
# FIXTURES
# ============================================================

# Utiliser un stockage temporaire pour les fichiers de test.
@pytest.fixture(autouse=True)
def temporary_media(settings, tmp_path):
    settings.MEDIA_ROOT = tmp_path
    return tmp_path


# Créer un utilisateur de test.
@pytest.fixture
def user(django_user_model):
    return django_user_model.objects.create_user(
        username="nabalma"
    )


# Créer un véhicule de test.
@pytest.fixture
def vehicle():
    carrier = models.Carrier.objects.create(
        name="Test Carrier"
    )

    return models.Vehicle.objects.create(
        carrier=carrier,
        tractor_registration="TEST-001",
        tanker_registration="TEST-002",
        tractor_manufacture_year=2020,
        tanker_manufacture_year=2021,
        vehicle_coupling_start_date=date(2024, 1, 1),
    )


# Créer une immobilisation servant d'objet de rattachement.
@pytest.fixture
def owner(vehicle):
    return models.Downtime.objects.create(
        vehicle=vehicle,
        start_date=timezone.now(),
    )


# ============================================================
# FONCTIONS UTILITAIRES
# ============================================================

# Préparer une preuve fictive.
def make_evidence(filename="preuve.pdf"):
    return {
        "title": "Justificatif",
        "file": SimpleUploadedFile(
            filename,
            b"Contenu fictif du fichier",
            content_type="application/pdf",
        ),
        "description": "Preuve de test",
    }


# ============================================================
# TESTS DE CREATION
# ============================================================

# 1. Aucune preuve fournie.
def test_create_evidences_without_files(owner, user):
    result = create_evidences(
        owner=owner,
        evidences=[],
        created_by=user,
    )

    assert result == []
    assert models.Evidence.objects.count() == 0


# 2. Création d'une preuve valide.
def test_create_one_evidence(owner, user):
    result = create_evidences(
        owner=owner,
        evidences=[make_evidence()],
        created_by=user,
    )

    assert len(result) == 1
    assert models.Evidence.objects.count() == 1

    evidence = models.Evidence.objects.get()

    assert evidence.owner_type == EvidenceOwnerType.DOWNTIME
    assert evidence.owner_id == owner.pk
    assert evidence.title == "Justificatif"
    assert evidence.original_filename == "preuve.pdf"
    assert evidence.created_by == user
    assert evidence.updated_by == user
    assert evidence.file.storage.exists(evidence.file.name)


# 3. Création de trois preuves valides.
def test_create_three_evidences(owner, user):
    evidences = [
        make_evidence("preuve1.pdf"),
        make_evidence("preuve2.pdf"),
        make_evidence("preuve3.pdf"),
    ]

    result = create_evidences(
        owner=owner,
        evidences=evidences,
        created_by=user,
    )

    assert len(result) == 3
    assert models.Evidence.objects.count() == 3


# 4. Refuser quatre preuves simultanées.
def test_reject_four_evidences(owner, user):
    evidences = [make_evidence() for _ in range(4)]

    with pytest.raises(ValidationError, match="nombre maximal"):
        create_evidences(
            owner=owner,
            evidences=evidences,
            created_by=user,
        )

    assert models.Evidence.objects.count() == 0


# 5. Refuser un dépassement de la limite existante.
def test_reject_evidences_exceeding_existing_limit(owner, user):
    create_evidences(
        owner=owner,
        evidences=[make_evidence(), make_evidence()],
        created_by=user,
    )

    with pytest.raises(ValidationError, match="nombre maximal"):
        create_evidences(
            owner=owner,
            evidences=[make_evidence(), make_evidence()],
            created_by=user,
        )

    assert models.Evidence.objects.count() == 2


# 6. Refuser une preuve sans fichier.
def test_reject_evidence_without_file(owner, user):
    evidence = make_evidence()
    evidence["file"] = None

    with pytest.raises(ValidationError, match="fichier justificatif"):
        create_evidences(
            owner=owner,
            evidences=[evidence],
            created_by=user,
        )

    assert models.Evidence.objects.count() == 0


# 7. Refuser une preuve sans titre valide.
@pytest.mark.parametrize("title", ["", "   ", None])
def test_reject_evidence_without_title(owner, user, title):
    evidence = make_evidence()
    evidence["title"] = title

    with pytest.raises(ValidationError, match="titre"):
        create_evidences(
            owner=owner,
            evidences=[evidence],
            created_by=user,
        )

    assert models.Evidence.objects.count() == 0


# 8. Refuser un objet supprimé logiquement.
def test_reject_evidence_for_deleted_owner(owner, user):
    owner.is_deleted = True
    owner.save(update_fields=["is_deleted"])

    with pytest.raises(ValidationError, match="introuvable ou supprimé"):
        create_evidences(
            owner=owner,
            evidences=[make_evidence()],
            created_by=user,
        )

    assert models.Evidence.objects.count() == 0


# 9. Refuser un type d'objet non autorisé.
def test_reject_unsupported_owner_type(vehicle, user):
    with pytest.raises(ValidationError, match="ne peut pas recevoir"):
        create_evidences(
            owner=vehicle,
            evidences=[make_evidence()],
            created_by=user,
        )

    assert models.Evidence.objects.count() == 0


# 10. Vérifier le rollback et le nettoyage des fichiers.
def test_rollback_and_file_cleanup(
    owner, user, monkeypatch, temporary_media
):
    original_save = models.Evidence.save
    save_count = 0

    # Simuler une erreur lors du deuxième enregistrement.
    def failing_save(self, *args, **kwargs):
        nonlocal save_count
        save_count += 1

        if save_count == 2:
            raise IntegrityError("Erreur simulée")

        return original_save(self, *args, **kwargs)

    monkeypatch.setattr(models.Evidence, "save", failing_save)

    with pytest.raises(IntegrityError, match="Erreur simulée"):
        create_evidences(
            owner=owner,
            evidences=[
                make_evidence("preuve1.pdf"),
                make_evidence("preuve2.pdf"),
            ],
            created_by=user,
        )

    # Les écritures en base doivent être annulées.
    assert save_count == 2
    assert models.Evidence.objects.count() == 0

    # Les fichiers physiques doivent être supprimés.
    remaining_files = [
        path for path in temporary_media.rglob("*")
        if path.is_file()
    ]

    assert remaining_files == []