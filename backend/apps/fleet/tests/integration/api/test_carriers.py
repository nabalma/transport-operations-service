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