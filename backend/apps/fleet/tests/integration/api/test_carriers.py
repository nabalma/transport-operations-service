import pytest
from django.contrib.auth.models import Group
from django.urls import reverse
from rest_framework.test import APIClient

from apps.accounts.constants import UserGroup
from apps.fleet import models
from apps.fleet.constants import CarrierStatus

pytestmark = pytest.mark.django_db


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def fleet_manager_client(api_client, django_user_model):
    user = django_user_model.objects.create_user(
        username="fleet-manager",
        password="test-password",
    )

    group, _ = Group.objects.get_or_create(
        name=UserGroup.FLEET_MANAGER,
    )
    user.groups.add(group)

    api_client.force_authenticate(user=user)

    return api_client

@pytest.fixture
def manager_client(api_client, user):
    group, _ = Group.objects.get_or_create(
        name=UserGroup.MANAGER,
    )
    user.groups.add(group)

    api_client.force_authenticate(user=user)

    return api_client

@pytest.fixture
def carriers():
    active_carrier = models.Carrier.objects.create(
        name="TransPetrole",
        status=CarrierStatus.ACTIVE,
    )
    inactive_carrier = models.Carrier.objects.create(
        name="PetroLog",
        status=CarrierStatus.INACTIVE,
    )

    return active_carrier, inactive_carrier


def test_carriers_can_be_filtered_by_name(
    fleet_manager_client,
    carriers,
):
    url = reverse("carrier-list")

    response = fleet_manager_client.get(
        url,
        {"name__icontains": "petro"},
    )

    assert response.status_code == 200
    assert response.data["count"] == 2
    assert len(response.data["results"]) == 2


def test_carriers_can_be_filtered_by_status(
    fleet_manager_client,
    carriers,
):
    url = reverse("carrier-list")

    response = fleet_manager_client.get(
        url,
        {"status": CarrierStatus.ACTIVE},
    )

    assert response.status_code == 200
    assert response.data["count"] == 1
    assert len(response.data["results"]) == 1


def test_carriers_are_paginated(fleet_manager_client, carriers):
    url = reverse("carrier-list")

    response = fleet_manager_client.get(
        url,
        {"page": 1, "page_size": 1},
    )

    assert response.status_code == 200
    assert response.data["count"] == 2
    assert len(response.data["results"]) == 1
    assert response.data["next"] is not None



def test_manager_can_create_a_carrier(manager_client, user):
    url = reverse("carrier-list")

    payload = {
        "name": "Nouveau Transporteur",
        "address": "123 rue principale",
        "contact_phone": "+1 555 123 4567",
        "contact_email": "contact@example.com",
        "status": CarrierStatus.ACTIVE,
    }

    response = manager_client.post(url, payload, format="json")

    assert response.status_code == 201
    assert response.data["name"] == payload["name"]
    assert response.data["contact_email"] == payload["contact_email"]
    assert response.data["status"] == payload["status"]

    carrier = models.Carrier.objects.get(name=payload["name"])

    assert carrier.created_by == user
    assert carrier.updated_by == user


def test_fleet_manager_cannot_create_a_carrier(fleet_manager_client):
    url = reverse("carrier-list")

    payload = {
        "name": "Transporteur non autorisé",
        "status": CarrierStatus.ACTIVE,
    }

    response = fleet_manager_client.post(url, payload, format="json")

    assert response.status_code == 403
    assert not models.Carrier.objects.filter(
        name=payload["name"],
    ).exists()




def test_manager_cannot_create_a_carrier_without_name(manager_client):
    url = reverse("carrier-list")

    payload = {
        "status": CarrierStatus.ACTIVE,
    }

    response = manager_client.post(url, payload, format="json")

    assert response.status_code == 400
    assert "name" in response.data

def test_manager_can_create_active_carrier_by_default(manager_client):
    url = reverse("carrier-list")

    payload = {
        "name": "Transporteur actif par défaut",
    }

    response = manager_client.post(url, payload, format="json")

    assert response.status_code == 201
    assert response.data["status"] == CarrierStatus.ACTIVE


def test_manager_cannot_create_duplicate_carrier(manager_client):
    existing_carrier = models.Carrier.objects.create(
        name="Transport Express",
        status=CarrierStatus.ACTIVE,
    )

    url = reverse("carrier-list")

    payload = {
        "name": existing_carrier.name,
    }

    response = manager_client.post(url, payload, format="json")

    assert response.status_code == 400
    assert "name" in response.data

    assert models.Carrier.objects.filter(
        name=existing_carrier.name,
    ).count() == 1


def test_manager_cannot_set_audit_fields_when_creating_carrier(
    manager_client,
    user,
    django_user_model,
):
    other_user = django_user_model.objects.create_user(
        username="other-user",
    )

    url = reverse("carrier-list")

    payload = {
        "name": "Transporteur audit protégé",
        "created_by": other_user.pk,
        "is_deleted": True,
    }

    response = manager_client.post(url, payload, format="json")

    assert response.status_code == 201

    carrier = models.Carrier.objects.get(
        name=payload["name"],
    )

    assert carrier.created_by == user
    assert carrier.is_deleted is False