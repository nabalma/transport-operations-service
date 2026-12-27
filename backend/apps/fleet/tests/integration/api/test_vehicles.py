from datetime import date

import pytest
from django.contrib.auth.models import Group
from django.urls import reverse
from rest_framework.test import APIClient

from apps.accounts.constants import UserGroup
from apps.fleet import models

pytestmark = pytest.mark.django_db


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
def api_client():
    return APIClient()


@pytest.fixture
def vehicles():
    carrier = models.Carrier.objects.create(name="Test Carrier")

    return [
        models.Vehicle.objects.create(
            carrier=carrier,
            tractor_registration=f"TRACTOR-{index}",
            tanker_registration=f"TANKER-{index}",
            tractor_manufacture_year=2020,
            tanker_manufacture_year=2021,
            vehicle_coupling_start_date=date(2024, 1, index),
        )
        for index in range(1, 4)
    ]


def test_vehicles_are_paginated(fleet_manager_client, vehicles):
    url = reverse("vehicle-list")

    response = fleet_manager_client.get(
        url,
        {"page": 1, "page_size": 2},
    )

    assert response.status_code == 200
    assert response.data["count"] == 3
    assert len(response.data["results"]) == 2
    assert response.data["next"] is not None