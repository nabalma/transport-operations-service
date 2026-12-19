from django.conf import settings
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient


def test_anonymous_user_can_access_csrf_cookie():
    # Arrange
    client = APIClient()
    url = reverse("csrf-cookie")

    # Act
    response = client.get(url)

    # Assert
    assert 200 <= response.status_code < 300


def test_csrf_cookie_returns_no_content():
    # Arrange
    client = APIClient()
    url = reverse("csrf-cookie")

    # Act
    response = client.get(url)

    # Assert
    assert response.status_code == status.HTTP_204_NO_CONTENT
    assert response.content == b""


def test_csrf_cookie_is_generated():
    # Arrange
    client = APIClient()
    url = reverse("csrf-cookie")

    # Act
    response = client.get(url)

    # Assert
    assert settings.CSRF_COOKIE_NAME in response.cookies
    assert response.cookies[settings.CSRF_COOKIE_NAME].value != ""