import pytest
from django.contrib.auth.models import AnonymousUser, Group

from apps.accounts.constants import FleetMenu, UserGroup
from apps.fleet.services.permissions import (
    FLEET_PERMISSIONS,
    can_access_fleet,
    get_accessible_menus,
)


def test_anonymous_user_cannot_access_fleet():
    # Arrange
    user = AnonymousUser()

    # Act
    access = can_access_fleet(user)
    menus = get_accessible_menus(user)

    # Assert
    assert access is False
    assert menus == []


@pytest.mark.django_db
def test_authenticated_user_without_group_cannot_access_fleet(user):
    # Act
    access = can_access_fleet(user)
    menus = get_accessible_menus(user)

    # Assert
    assert access is False
    assert menus == []

@pytest.mark.django_db
def test_fleet_manager_can_access_fleet(user):
    # Arrange
    group, _ = Group.objects.get_or_create(
        name=UserGroup.FLEET_MANAGER
    )
    user.groups.add(group)

    # Act
    access = can_access_fleet(user)
    menus = get_accessible_menus(user)

    # Assert
    assert access is True
    assert "vehicles" in menus
    assert "defects" in menus


@pytest.mark.django_db
def test_superuser_without_group_cannot_access_fleet(user):
    # Arrange
    user.is_superuser = True
    user.is_staff = True
    user.save()

    # Act
    access = can_access_fleet(user)
    menus = get_accessible_menus(user)

    # Assert
    assert access is False
    assert menus == []


# Vérifier que chaque menu du catalogue possède une permission associée.
def test_all_fleet_menus_have_permissions():
    # Arrange
    declared_menus = set(FleetMenu)
    configured_menus = set(FLEET_PERMISSIONS)

    # Assert
    assert declared_menus == configured_menus