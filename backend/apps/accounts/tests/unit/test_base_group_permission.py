from types import SimpleNamespace

import pytest
from django.contrib.auth.models import AnonymousUser, Group, User

from apps.accounts.permissions import BaseGroupPermission


def test_anonymous_user_is_denied():
    # Arrange
    request = SimpleNamespace(user=AnonymousUser())
    permission = BaseGroupPermission()

    # Act
    result = permission.has_permission(request, view=None)

    # Assert
    assert result is False


class TestGroupPermission(BaseGroupPermission):

    def _get_allowed_groups(self, request, view):
        return ["SUPERVISOR"]


@pytest.mark.django_db
def test_authenticated_user_without_group_is_denied():
    # Arrange
    user = User.objects.create_user(username="nabalma")
    request = SimpleNamespace(user=user)
    permission = TestGroupPermission()

    # Act
    result = permission.has_permission(request, view=None)
    # Assert
    assert result is False


@pytest.mark.django_db
def test_authenticated_user_with_allowed_group_is_granted():

    # Arrange
    user = User.objects.create_user(username="nabalma")
    group = Group.objects.create(name="SUPERVISOR")
    user.groups.add(group)
    request = SimpleNamespace(user=user)
    permission = TestGroupPermission()

    # Act
    result = permission.has_permission(request, view=None)

    # Assert
    assert result is True


@pytest.mark.django_db
def test_authenticated_user_with_wrong_group_is_denied():
    # Arrange
    user = User.objects.create_user(username="nabalma")
    group = Group.objects.create(name="MANAGER")
    user.groups.add(group)

    request = SimpleNamespace(user=user)
    permission = TestGroupPermission()

    # Act
    result = permission.has_permission(request, view=None)

    # Assert
    assert result is False


@pytest.mark.django_db
def test_user_with_one_allowed_group_among_multiple_groups_is_granted():
    # Arrange
    user = User.objects.create_user(username="nabalma")
    manager = Group.objects.create(name="MANAGER")
    supervisor = Group.objects.create(name="SUPERVISOR")
    user.groups.add(manager, supervisor)

    request = SimpleNamespace(user=user)
    permission = TestGroupPermission()

    # Act
    result = permission.has_permission(request, view=None)

    # Assert
    assert result is True