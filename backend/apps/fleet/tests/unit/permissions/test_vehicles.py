from types import SimpleNamespace

import pytest
from django.contrib.auth.models import Group, User

from apps.accounts.constants import UserGroup
from apps.fleet.permissions.vehicles import VehiclePermission


@pytest.mark.django_db
@pytest.mark.parametrize(
    "group_name, method, expected",
    [
        (UserGroup.INSPECTOR, "GET", True),
        (UserGroup.INSPECTOR, "POST", False),
        (UserGroup.INSPECTOR, "PUT", False),
        (UserGroup.INSPECTOR, "PATCH", False),
        (UserGroup.INSPECTOR, "DELETE", False),

        (UserGroup.SUPERVISOR, "GET", True),
        (UserGroup.SUPERVISOR, "POST", True),
        (UserGroup.SUPERVISOR, "PUT", True),
        (UserGroup.SUPERVISOR, "PATCH", True),
        (UserGroup.SUPERVISOR, "DELETE", True),

        (UserGroup.MANAGER, "GET", True),
        (UserGroup.MANAGER, "POST", False),
        (UserGroup.MANAGER, "PUT", False),
        (UserGroup.MANAGER, "PATCH", False),
        (UserGroup.MANAGER, "DELETE", False),

        (UserGroup.FLEET_MANAGER, "GET", True),
        (UserGroup.FLEET_MANAGER, "POST", False),
        (UserGroup.FLEET_MANAGER, "PUT", False),
        (UserGroup.FLEET_MANAGER, "PATCH", False),
        (UserGroup.FLEET_MANAGER, "DELETE", False),
    ],
)

def test_vehicle_permissions(group_name, method, expected):
    # Arrange
    user = User.objects.create_user(username="nabalma")
    group = Group.objects.create(name=group_name)
    user.groups.add(group)

    request = SimpleNamespace(user=user, method=method)
    permission = VehiclePermission()

    # Act
    result = permission.has_permission(request, view=None)

    # Assert
    assert result is expected
