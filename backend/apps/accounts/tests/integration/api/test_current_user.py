from unittest.mock import patch

import pytest
from django.contrib.auth.models import Group
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient

from apps.accounts.constants import FleetMenu, TripsMenu, UserGroup
from apps.accounts.services import get_accessible_menus


# Retourner null lorsqu'aucun utilisateur n'est connecté.
def test_anonymous_user_receives_null():
    # Arrange
    client = APIClient()
    url = reverse("current-user")

    # Act
    response = client.get(url)

    # Assert
    assert response.status_code == status.HTTP_200_OK
    assert response.json() is None


@pytest.mark.django_db
def test_authenticated_user_without_group(django_user_model):
    # Arrange
    user = django_user_model.objects.create_user(username="nabalma")
    client = APIClient()
    client.force_login(user)
    url = reverse("current-user")

    # Act
    response = client.get(url)

    # Assert
    assert response.status_code == status.HTTP_200_OK
    assert response.data["username"] == "nabalma"
    assert response.data["groups"] == []
    assert response.data["modules"] == []
    assert response.data["menus"] == {}
    assert response.data["permissions"] == {}



@pytest.mark.django_db
def test_fleet_manager_can_access_fleet_module(django_user_model):
    # Arrange
    user = django_user_model.objects.create_user(username="fleet_manager")
    group, _ = Group.objects.get_or_create(name=UserGroup.FLEET_MANAGER)
    user.groups.add(group)

    client = APIClient()
    client.force_login(user)
    url = reverse("current-user")

    # Act
    response = client.get(url)

    # Assert
    assert response.status_code == status.HTTP_200_OK
    assert response.data["groups"] == [UserGroup.FLEET_MANAGER]
    assert response.data["modules"] == ["fleet"]
    assert set(response.data["menus"]) == {"fleet"}
    assert set(response.data["menus"]["fleet"]) == set(FleetMenu)
    assert "fleet" in response.data["permissions"]
    assert "carriers" in response.data["permissions"]["fleet"]
    carrier_permissions = response.data["permissions"]["fleet"]["carriers"]

    assert carrier_permissions["resource"] == "fleet.carriers"
    assert set(carrier_permissions["actions"]) == {
        "list",
        "retrieve",
    }

    maintenance_permissions = response.data["permissions"]["fleet"]

    assert (
        maintenance_permissions["maintenance-components"]["resource"]
        == "fleet.maintenance_components"
    )
    assert (
        maintenance_permissions["maintenance-work-order-items"]["resource"]
        == "fleet.maintenance_work_order_items"
    )
    assert (
        maintenance_permissions["maintenance-work-orders"]["resource"]
        == "fleet.maintenance_work_orders"
    )
    assert (
        maintenance_permissions["maintenance-schedules"]["resource"]
        == "fleet.maintenance_schedules"
    )


@pytest.mark.django_db
def test_superuser_without_group_has_no_accessible_modules(django_user_model):
    # Arrange
    user = django_user_model.objects.create_superuser(
        username="admin",
        email="admin@example.com",
        password="test-password",
    )

    client = APIClient()
    client.force_login(user)
    url = reverse("current-user")

    # Act
    response = client.get(url)

    # Assert
    assert response.status_code == status.HTTP_200_OK
    assert response.data["groups"] == []
    assert response.data["modules"] == []
    assert response.data["menus"] == {}


# Vérifier que le directeur des opérations accède aux deux modules.
@pytest.mark.django_db
def test_operations_manager_can_access_fleet_and_trips(django_user_model):
    # Arrange
    user = django_user_model.objects.create_user(username="ops_manager")
    group, _ = Group.objects.get_or_create(name=UserGroup.OPERATIONS_MANAGER)
    user.groups.add(group)

    client = APIClient()
    client.force_login(user)
    url = reverse("current-user")

    # Act
    response = client.get(url)

    # Assert
    assert response.status_code == status.HTTP_200_OK
    assert set(response.data["modules"]) == {"fleet", "trips"}
    assert set(response.data["menus"]) == {"fleet", "trips"}
    assert set(response.data["menus"]["fleet"]) == set(FleetMenu)
    assert set(response.data["menus"]["trips"]) == set(TripsMenu)


# Vérifier que les menus accessibles sont calculés une seule fois.
@pytest.mark.django_db
def test_accessible_menus_are_computed_only_once(django_user_model):
    # Arrange
    user = django_user_model.objects.create_user(username="fleet_manager")
    group, _ = Group.objects.get_or_create(name=UserGroup.FLEET_MANAGER)
    user.groups.add(group)

    client = APIClient()
    client.force_login(user)
    url = reverse("current-user")

    # Act
    with patch(
        "apps.accounts.serializers.get_accessible_menus",
        wraps=get_accessible_menus,
    ) as mock_get_menus:
        response = client.get(url)

    # Assert
    assert response.status_code == status.HTTP_200_OK
    mock_get_menus.assert_called_once_with(user)