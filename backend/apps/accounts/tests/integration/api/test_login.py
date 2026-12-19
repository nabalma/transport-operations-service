import pytest
from django.conf import settings
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient


@pytest.fixture
def api_client():
    return APIClient(enforce_csrf_checks=True)

@pytest.fixture
def csrf_token(api_client):
    response = api_client.get(reverse("csrf-cookie"))
    return response.cookies[settings.CSRF_COOKIE_NAME].value

@pytest.fixture
def user(db, django_user_model):
    return django_user_model.objects.create_user(
        username="nabalma",
        password="test-password",
    )

# Vérifier la connexion et l'ouverture de session avec des identifiants valides.
def test_login_with_valid_credentials(api_client, csrf_token, user):
    # Arrange
    url = reverse("login")
    data = {
        "username": user.username,
        "password": "test-password",
    }

    # Act
    response = api_client.post(
        url,
        data,
        format="json",
        HTTP_X_CSRFTOKEN=csrf_token,
    )

    # Assert
    assert response.status_code == status.HTTP_200_OK
    assert response.data["id"] == user.id
    assert response.data["username"] == user.username
    assert "password" not in response.data

    # Vérifier que la session est ouverte.
    me_response = api_client.get(reverse("current-user"))

    assert me_response.status_code == status.HTTP_200_OK
    assert me_response.data["id"] == user.id

# Refuser la connexion avec un mot de passe incorrect.
def test_login_with_invalid_password(api_client, csrf_token, user):
    # Arrange
    url = reverse("login")
    data = {
        "username": user.username,
        "password": "wrong-password",
    }

    # Act
    response = api_client.post(
        url,
        data,
        format="json",
        HTTP_X_CSRFTOKEN=csrf_token,
    )

    # Assert
    assert response.status_code == status.HTTP_400_BAD_REQUEST

# Refuser la connexion d'un utilisateur inexistant.
@pytest.mark.django_db
def test_login_with_unknown_username(api_client, csrf_token):
    # Arrange
    url = reverse("login")
    data = {
        "username": "unknown_user",
        "password": "test-password",
    }

    # Act
    response = api_client.post(
        url,
        data,
        format="json",
        HTTP_X_CSRFTOKEN=csrf_token,
    )

    # Assert
    assert response.status_code == status.HTTP_400_BAD_REQUEST


# Refuser la connexion sans nom d'utilisateur.
def test_login_without_username(api_client, csrf_token):
    # Arrange
    url = reverse("login")
    data = {
        "password": "test-password",
    }

    # Act
    response = api_client.post(
        url,
        data,
        format="json",
        HTTP_X_CSRFTOKEN=csrf_token,
    )

    # Assert
    assert response.status_code == status.HTTP_400_BAD_REQUEST
    assert "username" in response.data


# Refuser la connexion sans mot de passe.
def test_login_without_password(api_client, csrf_token):
    # Arrange
    url = reverse("login")
    data = {
        "username": "nabalma",
    }

    # Act
    response = api_client.post(
        url,
        data,
        format="json",
        HTTP_X_CSRFTOKEN=csrf_token,
    )

    # Assert
    assert response.status_code == status.HTTP_400_BAD_REQUEST
    assert "password" in response.data

# Refuser la connexion en l'absence du jeton CSRF.
def test_login_without_csrf_token(api_client, csrf_token, user):
    # Arrange
    url = reverse("login")
    data = {
        "username": user.username,
        "password": "test-password",
    }

    # Act
    response = api_client.post(
        url,
        data,
        format="json",
    )

    # Assert
    assert response.status_code == status.HTTP_403_FORBIDDEN


# Refuser la connexion avec un jeton CSRF invalide.
def test_login_with_invalid_csrf_token(api_client, csrf_token, user):
    # Arrange
    url = reverse("login")
    data = {
        "username": user.username,
        "password": "test-password",
    }

    # Act
    response = api_client.post(
        url,
        data,
        format="json",
        HTTP_X_CSRFTOKEN="invalid-token",
    )

    # Assert
    assert response.status_code == status.HTTP_403_FORBIDDEN