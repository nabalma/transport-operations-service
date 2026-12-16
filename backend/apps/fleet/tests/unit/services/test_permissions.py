from django.contrib.auth.models import AnonymousUser
from apps.fleet.services.permissions import can_access_fleet, get_accessible_menus
import pytest
from django.contrib.auth.models import Group
from apps.fleet.constants import UserGroup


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