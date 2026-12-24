import pytest
from django.contrib.auth.models import Group
from django.core.files.uploadedfile import SimpleUploadedFile
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient

from apps.accounts.constants import UserGroup
from apps.fleet import models
from apps.fleet.constants import (
    EvidenceOwnerType,
    VehicleDocumentType,
    VehicleScope,
)

pytestmark = pytest.mark.django_db


# ============================================================
# FIXTURES
# ============================================================

# Utiliser un stockage temporaire pour protéger les fichiers réels.
@pytest.fixture(autouse=True)
def temporary_media(settings, tmp_path):
    settings.MEDIA_ROOT = tmp_path
    return tmp_path


# Créer un client API anonyme.
@pytest.fixture
def api_client():
    return APIClient()


# Créer un utilisateur autorisé à consulter les fichiers.
@pytest.fixture
def authorized_client(api_client, user):
    group, _ = Group.objects.get_or_create(
        name=UserGroup.FLEET_MANAGER
    )

    user.groups.add(group)
    api_client.force_authenticate(user=user)

    return api_client


# Créer un défaut.
@pytest.fixture
def defect(vehicle, user):
    return models.Defect.objects.create(
        vehicle=vehicle,
        description="Fuite d'huile constatée",
        created_by=user,
        updated_by=user,
    )


# Créer une preuve rattachée au défaut.
@pytest.fixture
def evidence(defect, user):
    return models.Evidence.objects.create(
        owner_type=EvidenceOwnerType.DEFECT,
        owner_id=defect.pk,
        file=SimpleUploadedFile(
            "preuve.pdf",
            b"Contenu de la preuve",
            content_type="application/pdf",
        ),
        original_filename="preuve.pdf",
        created_by=user,
        updated_by=user,
    )


# Créer un document véhicule.
@pytest.fixture
def vehicle_document(vehicle, user):
    return models.VehicleDocument.objects.create(
        vehicle=vehicle,
        scope=VehicleScope.VEHICLE,
        document_type=VehicleDocumentType.CIVIL_INSURANCE,
        file=SimpleUploadedFile(
            "assurance.pdf",
            b"Contenu de l'assurance",
            content_type="application/pdf",
        ),
        original_filename="assurance.pdf",
        created_by=user,
        updated_by=user,
    )


# Préparer les deux catégories de téléchargement.
@pytest.fixture(params=["evidence", "vehicle_document"])
def download_resource(request):
    resource = request.getfixturevalue(request.param)

    if request.param == "evidence":
        url = reverse(
            "defect-download-evidence",
            kwargs={
                "pk": resource.owner_id,
                "evidence_id": resource.pk,
            },
        )
    else:
        url = reverse(
            "vehicle-document-download",
            kwargs={"pk": resource.pk},
        )

    return resource, url


# ============================================================
# AUTHENTIFICATION ET AUTORISATIONS
# ============================================================

# 1. Refuser le téléchargement aux utilisateurs anonymes.
def test_anonymous_user_cannot_download(
    api_client, download_resource
):
    _, url = download_resource

    response = api_client.get(url)

    assert response.status_code == status.HTTP_403_FORBIDDEN


# 2. Refuser le téléchargement aux utilisateurs sans groupe.
def test_user_without_group_cannot_download(
    api_client, user, download_resource
):
    _, url = download_resource

    api_client.force_authenticate(user=user)

    response = api_client.get(url)

    assert response.status_code == status.HTTP_403_FORBIDDEN


# 3. Autoriser les quatre groupes habilités à consulter les fichiers.
@pytest.mark.parametrize(
    "group_name",
    [
        UserGroup.MANAGER,
        UserGroup.SUPERVISOR,
        UserGroup.INSPECTOR,
        UserGroup.FLEET_MANAGER,
    ],
)
def test_authorized_groups_can_download(
    api_client, user, download_resource, group_name
):
    _, url = download_resource

    group, _ = Group.objects.get_or_create(name=group_name)
    user.groups.add(group)

    api_client.force_authenticate(user=user)

    response = api_client.get(url)

    assert response.status_code == status.HTTP_200_OK
    assert response.streaming is True

    response.close()


# ============================================================
# VERIFICATION DU FICHIER TELECHARGE
# ============================================================

# 4. Vérifier que le nom original est conservé.
def test_download_preserves_original_filename(
    authorized_client, download_resource
):
    resource, url = download_resource

    response = authorized_client.get(url)

    assert response.status_code == status.HTTP_200_OK

    content_disposition = response["Content-Disposition"]

    assert "attachment" in content_disposition
    assert resource.original_filename in content_disposition

    response.close()


# 5. Vérifier que le contenu téléchargé est correct.
def test_download_returns_correct_file_content(
    authorized_client, download_resource
):
    resource, url = download_resource

    with resource.file.open("rb") as file:
        expected_content = file.read()

    response = authorized_client.get(url)

    assert response.status_code == status.HTTP_200_OK

    downloaded_content = b"".join(response.streaming_content)

    assert downloaded_content == expected_content


# ============================================================
# PROTECTION CONTRE LES ACCES DIRECTS
# ============================================================

# 6. Refuser les anciennes URL directes du stockage.
def test_direct_media_url_is_not_accessible(
    api_client, download_resource
):
    resource, _ = download_resource

    # Vérifier que le fichier existe réellement.
    assert resource.file.storage.exists(resource.file.name)

    direct_url = resource.file.url

    response = api_client.get(direct_url)

    assert response.status_code == status.HTTP_404_NOT_FOUND


# 7. Un utilisateur autorisé doit également passer par l'API.
def test_authorized_user_cannot_access_direct_media_url(
    authorized_client, download_resource
):
    resource, _ = download_resource

    direct_url = resource.file.url

    response = authorized_client.get(direct_url)

    assert response.status_code == status.HTTP_404_NOT_FOUND


# ============================================================
# FICHIERS SUPPRIMES OU INTROUVABLES
# ============================================================

# 8. Refuser le téléchargement d'une ressource supprimée logiquement.
def test_reject_download_of_deleted_resource(
    authorized_client, download_resource
):
    resource, url = download_resource

    resource.is_deleted = True
    resource.save(update_fields=["is_deleted"])

    response = authorized_client.get(url)

    assert response.status_code == status.HTTP_404_NOT_FOUND


# 9. Retourner 404 lorsque le fichier physique est introuvable.
def test_reject_download_of_missing_file(
    authorized_client, download_resource, temporary_media
):
    resource, url = download_resource

    # S'assurer que le fichier appartient au stockage temporaire.
    from pathlib import Path

    file_path = Path(resource.file.path).resolve()

    assert file_path.is_relative_to(temporary_media.resolve())

    # Supprimer uniquement le fichier fictif du test.
    resource.file.storage.delete(resource.file.name)

    assert not resource.file.storage.exists(resource.file.name)

    response = authorized_client.get(url)

    assert response.status_code == status.HTTP_404_NOT_FOUND


# 10. Refuser le téléchargement d'un document sans fichier.
def test_reject_vehicle_document_without_file(
    authorized_client, vehicle
):
    document = models.VehicleDocument.objects.create(
        vehicle=vehicle,
        scope=VehicleScope.VEHICLE,
        document_type=VehicleDocumentType.CIVIL_INSURANCE,
    )

    url = reverse(
        "vehicle-document-download",
        kwargs={"pk": document.pk},
    )

    response = authorized_client.get(url)

    assert response.status_code == status.HTTP_404_NOT_FOUND


# ============================================================
# RATTACHEMENT DES PREUVES
# ============================================================

# 11. Refuser une preuve appartenant à un autre défaut.
def test_reject_evidence_belonging_to_another_defect(
    authorized_client, evidence, vehicle
):
    other_defect = models.Defect.objects.create(
        vehicle=vehicle,
        description="Deuxième défaut",
    )

    url = reverse(
        "defect-download-evidence",
        kwargs={
            "pk": other_defect.pk,
            "evidence_id": evidence.pk,
        },
    )

    response = authorized_client.get(url)

    assert response.status_code == status.HTTP_404_NOT_FOUND


# 12. Refuser une preuve rattachée à un défaut supprimé.
def test_reject_evidence_of_deleted_defect(
    authorized_client, defect, evidence
):
    defect.is_deleted = True
    defect.save(update_fields=["is_deleted"])

    url = reverse(
        "defect-download-evidence",
        kwargs={
            "pk": defect.pk,
            "evidence_id": evidence.pk,
        },
    )

    response = authorized_client.get(url)

    assert response.status_code == status.HTTP_404_NOT_FOUND


# 13. Refuser une preuve appartenant à un autre type d'objet.
def test_reject_evidence_with_wrong_owner_type(
    authorized_client, defect, evidence
):
    evidence.owner_type = EvidenceOwnerType.INSPECTION
    evidence.save(update_fields=["owner_type"])

    url = reverse(
        "defect-download-evidence",
        kwargs={
            "pk": defect.pk,
            "evidence_id": evidence.pk,
        },
    )

    response = authorized_client.get(url)

    assert response.status_code == status.HTTP_404_NOT_FOUND


# ============================================================
# VERIFICATION DES URL RETOURNEES PAR LES SERIALIZERS
# ============================================================

# 14. Vérifier que le défaut retourne une URL protégée.
def test_defect_returns_protected_evidence_url(
    authorized_client, defect, evidence
):
    url = reverse(
        "defect-detail",
        kwargs={"pk": defect.pk},
    )

    response = authorized_client.get(url)

    assert response.status_code == status.HTTP_200_OK
    assert len(response.data["evidences"]) == 1

    file_url = response.data["evidences"][0]["file"]

    expected_url = reverse(
        "defect-download-evidence",
        kwargs={
            "pk": defect.pk,
            "evidence_id": evidence.pk,
        },
    )

    assert file_url.endswith(expected_url)
    assert "/media/" not in file_url


# 15. Vérifier que le document véhicule retourne une URL protégée.
def test_vehicle_document_returns_protected_url(
    authorized_client, vehicle_document
):
    url = reverse(
        "vehicle-document-detail",
        kwargs={"pk": vehicle_document.pk},
    )

    response = authorized_client.get(url)

    assert response.status_code == status.HTTP_200_OK

    file_url = response.data["file"]

    expected_url = reverse(
        "vehicle-document-download",
        kwargs={"pk": vehicle_document.pk},
    )

    assert file_url.endswith(expected_url)
    assert "/media/" not in file_url