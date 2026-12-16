from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient

import pytest

from django.contrib.auth.models import Group
from apps.fleet.constants import UserGroup


def test_anonymous_user_cannot_access_current_user():
    # Arrange
    client = APIClient()
    url = reverse("current-user")

    # Act
    response = client.get(url)

    # Assert
    assert response.status_code == status.HTTP_403_FORBIDDEN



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