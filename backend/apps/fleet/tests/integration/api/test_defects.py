import pytest
from django.contrib.auth.models import Group
from django.core.files.uploadedfile import SimpleUploadedFile
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient

from apps.accounts.constants import UserGroup
from apps.fleet import models
from apps.fleet.constants import DefectStatus, EvidenceOwnerType

# Autoriser les tests de ce fichier à utiliser la base de données de test.
pytestmark = pytest.mark.django_db


# ============================================================
# FIXTURES
# ============================================================

# Utiliser un stockage temporaire pour les fichiers de test.
@pytest.fixture(autouse=True)
def temporary_media(settings, tmp_path):
    settings.MEDIA_ROOT = tmp_path
    return tmp_path


# Créer un client API anonyme.
@pytest.fixture
def api_client():
    return APIClient()


# Créer un client authentifié avec le rôle Fleet Manager.
@pytest.fixture
def fleet_manager_client(api_client, user):
    group, _ = Group.objects.get_or_create(
        name=UserGroup.FLEET_MANAGER
    )
    user.groups.add(group)

    api_client.force_authenticate(user=user)

    return api_client


# Créer un défaut existant.
@pytest.fixture
def defect(vehicle, user):
    return models.Defect.objects.create(
        vehicle=vehicle,
        description="Fuite d'huile constatée",
        status=DefectStatus.OPEN,
        created_by=user,
        updated_by=user,
    )


# ============================================================
# FONCTIONS UTILITAIRES
# ============================================================

# Préparer un fichier fictif.
def make_file(filename="preuve.pdf"):
    return SimpleUploadedFile(
        filename,
        b"Contenu fictif du fichier",
        content_type="application/pdf",
    )


# Préparer les données de création d'un défaut.
def make_defect_data(vehicle):
    return {
        "vehicle": str(vehicle.pk),
        "description": "Fuite d'huile constatée",
    }


# ============================================================
# CREATION D'UN DEFAUT
# ============================================================

# 1. Créer un défaut sans preuve.
def test_create_defect_without_evidence(
    fleet_manager_client, vehicle, user
):
    url = reverse("defect-list")
    data = make_defect_data(vehicle)

    response = fleet_manager_client.post(
        url, data, format="multipart"
    )

    assert response.status_code == status.HTTP_201_CREATED
    assert response.data["evidences"] == []
    assert "warning" not in response.data

    assert models.Defect.objects.count() == 1
    assert models.Evidence.objects.count() == 0

    defect = models.Defect.objects.get()

    assert defect.created_by == user
    assert defect.vehicle == vehicle


# 2. Créer un défaut avec une ou plusieurs preuves.
@pytest.mark.parametrize("file_count", [1, 2, 3])
def test_create_defect_with_evidences(
    fleet_manager_client, vehicle, user, file_count
):
    url = reverse("defect-list")
    data = make_defect_data(vehicle)

    data["evidences"] = [
        make_file(f"preuve{i}.pdf")
        for i in range(file_count)
    ]

    response = fleet_manager_client.post(
        url, data, format="multipart"
    )

    assert response.status_code == status.HTTP_201_CREATED
    assert "warning" not in response.data
    assert len(response.data["evidences"]) == file_count

    defect = models.Defect.objects.get()

    evidences = models.Evidence.objects.filter(
        owner_type=EvidenceOwnerType.DEFECT,
        owner_id=defect.pk,
        is_deleted=False,
    )

    assert evidences.count() == file_count

    for evidence in evidences:
        assert evidence.created_by == user
        assert evidence.file.storage.exists(evidence.file.name)


# 3. Conserver le défaut si quatre preuves sont envoyées.
def test_create_defect_with_too_many_evidences(
    fleet_manager_client, vehicle
):
    url = reverse("defect-list")
    data = make_defect_data(vehicle)

    data["evidences"] = [
        make_file(f"preuve{i}.pdf")
        for i in range(4)
    ]

    response = fleet_manager_client.post(
        url, data, format="multipart"
    )

    assert response.status_code == status.HTTP_201_CREATED
    assert "warning" in response.data
    assert response.data["evidences"] == []

    assert models.Defect.objects.count() == 1
    assert models.Evidence.objects.count() == 0


# 4. Refuser un défaut sans description.
def test_reject_defect_without_description(
    fleet_manager_client, vehicle
):
    url = reverse("defect-list")

    data = {
        "vehicle": str(vehicle.pk),
        "evidences": [make_file()],
    }

    response = fleet_manager_client.post(
        url, data, format="multipart"
    )

    assert response.status_code == status.HTTP_400_BAD_REQUEST
    assert "description" in response.data

    assert models.Defect.objects.count() == 0
    assert models.Evidence.objects.count() == 0


# ============================================================
# AJOUT DE PREUVES A UN DEFAUT EXISTANT
# ============================================================

# 5. Ajouter des preuves à un défaut existant.
@pytest.mark.parametrize("file_count", [1, 2, 3])
def test_add_evidences_to_existing_defect(
    fleet_manager_client, defect, file_count
):
    url = reverse("defect-add-evidences", args=[defect.pk])

    data = {
        "evidences": [
            make_file(f"preuve{i}.pdf")
            for i in range(file_count)
        ]
    }

    response = fleet_manager_client.post(
        url, data, format="multipart"
    )

    assert response.status_code == status.HTTP_200_OK
    assert response.data["id"] == str(defect.pk)
    assert len(response.data["evidences"]) == file_count

    assert models.Defect.objects.count() == 1
    assert models.Evidence.objects.count() == file_count


# 6. Refuser un ajout sans fichier.
def test_reject_add_evidences_without_file(
    fleet_manager_client, defect
):
    url = reverse("defect-add-evidences", args=[defect.pk])

    response = fleet_manager_client.post(
        url, {}, format="multipart"
    )

    assert response.status_code == status.HTTP_400_BAD_REQUEST
    assert "detail" in response.data
    assert models.Evidence.objects.count() == 0


# 7. Refuser une quatrième preuve.
def test_reject_fourth_evidence(
    fleet_manager_client, defect
):
    url = reverse("defect-add-evidences", args=[defect.pk])

    first_response = fleet_manager_client.post(
        url,
        {
            "evidences": [
                make_file("preuve1.pdf"),
                make_file("preuve2.pdf"),
                make_file("preuve3.pdf"),
            ]
        },
        format="multipart",
    )

    assert first_response.status_code == status.HTTP_200_OK

    second_response = fleet_manager_client.post(
        url,
        {"evidences": [make_file("preuve4.pdf")]},
        format="multipart",
    )

    assert second_response.status_code == status.HTTP_400_BAD_REQUEST
    assert models.Evidence.objects.count() == 3


# 8. Autoriser l'ajout de preuves après clôture.
def test_add_evidence_to_released_defect(
    fleet_manager_client, defect
):
    defect.status = DefectStatus.RELEASED
    defect.save(update_fields=["status"])

    url = reverse("defect-add-evidences", args=[defect.pk])

    response = fleet_manager_client.post(
        url,
        {"evidences": [make_file()]},
        format="multipart",
    )

    assert response.status_code == status.HTTP_200_OK
    assert models.Evidence.objects.count() == 1

    defect.refresh_from_db()

    assert defect.status == DefectStatus.RELEASED


# 9. Refuser l'ajout à un défaut supprimé.
def test_reject_evidence_for_deleted_defect(
    fleet_manager_client, defect
):
    defect.is_deleted = True
    defect.save(update_fields=["is_deleted"])

    url = reverse("defect-add-evidences", args=[defect.pk])

    response = fleet_manager_client.post(
        url,
        {"evidences": [make_file()]},
        format="multipart",
    )

    assert response.status_code == status.HTTP_404_NOT_FOUND
    assert models.Evidence.objects.count() == 0


# 10. Ne pas modifier les informations du défaut lors d'un ajout.
def test_add_evidences_does_not_modify_defect(
    fleet_manager_client, defect
):
    original_description = defect.description
    original_status = defect.status

    url = reverse("defect-add-evidences", args=[defect.pk])

    response = fleet_manager_client.post(
        url,
        {
            "description": "Description modifiée",
            "status": DefectStatus.RELEASED,
            "evidences": [make_file()],
        },
        format="multipart",
    )

    assert response.status_code == status.HTTP_200_OK

    defect.refresh_from_db()

    assert defect.description == original_description
    assert defect.status == original_status


# ============================================================
# CONSULTATION DES PREUVES
# ============================================================

# 11. Retourner les preuves lors de la consultation du défaut.
def test_retrieve_defect_with_evidences(
    fleet_manager_client, defect
):
    upload_url = reverse(
        "defect-add-evidences", args=[defect.pk]
    )

    upload_response = fleet_manager_client.post(
        upload_url,
        {"evidences": [make_file("facture.pdf")]},
        format="multipart",
    )

    assert upload_response.status_code == status.HTTP_200_OK

    detail_url = reverse("defect-detail", args=[defect.pk])

    response = fleet_manager_client.get(detail_url)

    assert response.status_code == status.HTTP_200_OK
    assert len(response.data["evidences"]) == 1

    evidence = response.data["evidences"][0]

    assert evidence["original_filename"] == "facture.pdf"
    assert evidence["owner_type"] == EvidenceOwnerType.DEFECT
    assert evidence["file"]


# 12. Ne pas retourner les preuves supprimées.
def test_exclude_deleted_evidences(
    fleet_manager_client, defect
):
    upload_url = reverse(
        "defect-add-evidences", args=[defect.pk]
    )

    fleet_manager_client.post(
        upload_url,
        {"evidences": [make_file()]},
        format="multipart",
    )

    evidence = models.Evidence.objects.get()
    evidence.is_deleted = True
    evidence.save(update_fields=["is_deleted"])

    detail_url = reverse("defect-detail", args=[defect.pk])

    response = fleet_manager_client.get(detail_url)

    assert response.status_code == status.HTTP_200_OK
    assert response.data["evidences"] == []


# 13. Ne pas mélanger les preuves de deux défauts.
def test_evidences_are_isolated_between_defects(
    fleet_manager_client, defect, vehicle
):
    other_defect = models.Defect.objects.create(
        vehicle=vehicle,
        description="Deuxième défaut",
    )

    upload_url = reverse(
        "defect-add-evidences", args=[defect.pk]
    )

    upload_response = fleet_manager_client.post(
        upload_url,
        {"evidences": [make_file()]},
        format="multipart",
    )

    assert upload_response.status_code == status.HTTP_200_OK

    detail_url = reverse(
        "defect-detail", args=[other_defect.pk]
    )

    response = fleet_manager_client.get(detail_url)

    assert response.status_code == status.HTTP_200_OK
    assert response.data["evidences"] == []


# ============================================================
# AUTHENTIFICATION ET PERMISSIONS
# ============================================================

# 14. Refuser la consultation aux utilisateurs anonymes.
def test_anonymous_user_cannot_read_defects(api_client):
    url = reverse("defect-list")

    response = api_client.get(url)

    assert response.status_code == status.HTTP_403_FORBIDDEN


# 15. Refuser la création aux utilisateurs anonymes.
def test_anonymous_user_cannot_create_defect(api_client, vehicle):
    url = reverse("defect-list")

    response = api_client.post(
        url,
        make_defect_data(vehicle),
        format="multipart",
    )

    assert response.status_code == status.HTTP_403_FORBIDDEN
    assert models.Defect.objects.count() == 0


# 16. Refuser l'ajout de preuves aux utilisateurs anonymes.
def test_anonymous_user_cannot_add_evidences(api_client, defect):
    url = reverse("defect-add-evidences", args=[defect.pk])

    response = api_client.post(
        url,
        {"evidences": [make_file()]},
        format="multipart",
    )

    assert response.status_code == status.HTTP_403_FORBIDDEN
    assert models.Evidence.objects.count() == 0


# 17. Refuser la création aux groupes non autorisés.
@pytest.mark.parametrize(
    "group_name",
    [
        UserGroup.INSPECTOR,
        UserGroup.SUPERVISOR,
        UserGroup.MANAGER,
        None,
    ],
)
def test_unauthorized_user_cannot_create_defect(
    api_client, user, vehicle, group_name
):
    if group_name:
        group, _ = Group.objects.get_or_create(name=group_name)
        user.groups.add(group)

    api_client.force_authenticate(user=user)

    url = reverse("defect-list")

    response = api_client.post(
        url,
        make_defect_data(vehicle),
        format="multipart",
    )

    assert response.status_code == status.HTTP_403_FORBIDDEN
    assert models.Defect.objects.count() == 0


# 18. Refuser l'ajout de preuves aux groupes non autorisés.
@pytest.mark.parametrize(
    "group_name",
    [
        UserGroup.INSPECTOR,
        UserGroup.SUPERVISOR,
        UserGroup.MANAGER,
        None,
    ],
)
def test_unauthorized_user_cannot_add_evidences(
    api_client, user, defect, group_name
):
    if group_name:
        group, _ = Group.objects.get_or_create(name=group_name)
        user.groups.add(group)

    api_client.force_authenticate(user=user)

    url = reverse("defect-add-evidences", args=[defect.pk])

    response = api_client.post(
        url,
        {"evidences": [make_file()]},
        format="multipart",
    )

    assert response.status_code == status.HTTP_403_FORBIDDEN
    assert models.Evidence.objects.count() == 0


# 19. Vérifier les groupes autorisés à consulter un défaut.
@pytest.mark.parametrize(
    "group_name",
    [
        UserGroup.INSPECTOR,
        UserGroup.SUPERVISOR,
        UserGroup.MANAGER,
        UserGroup.FLEET_MANAGER,
    ],
)
def test_authorized_groups_can_read_defect(
    api_client, user, defect, group_name
):
    group, _ = Group.objects.get_or_create(name=group_name)
    user.groups.add(group)

    api_client.force_authenticate(user=user)

    url = reverse("defect-detail", args=[defect.pk])

    response = api_client.get(url)

    assert response.status_code == status.HTTP_200_OK


# ============================================================
# GESTION DES ERREURS DE STOCKAGE
# ============================================================

# 20. Conserver le défaut si le stockage échoue.
def test_create_defect_with_storage_error(
    fleet_manager_client, vehicle, monkeypatch
):
    def simulate_storage_error(**kwargs):
        raise OSError("Erreur de stockage simulée")

    monkeypatch.setattr(
        "apps.fleet.views.defects.create_evidences",
        simulate_storage_error,
    )

    url = reverse("defect-list")

    data = make_defect_data(vehicle)
    data["evidences"] = [make_file()]

    response = fleet_manager_client.post(
        url, data, format="multipart"
    )

    assert response.status_code == status.HTTP_201_CREATED
    assert "warning" in response.data
    assert models.Defect.objects.count() == 1
    assert models.Evidence.objects.count() == 0


# 21. Retourner une erreur si le stockage échoue lors d'un ajout.
def test_add_evidences_with_storage_error(
    fleet_manager_client, defect, monkeypatch
):
    def simulate_storage_error(**kwargs):
        raise OSError("Erreur de stockage simulée")

    monkeypatch.setattr(
        "apps.fleet.views.defects.create_evidences",
        simulate_storage_error,
    )

    url = reverse("defect-add-evidences", args=[defect.pk])

    response = fleet_manager_client.post(
        url,
        {"evidences": [make_file()]},
        format="multipart",
    )

    assert response.status_code == status.HTTP_500_INTERNAL_SERVER_ERROR
    assert models.Evidence.objects.count() == 0