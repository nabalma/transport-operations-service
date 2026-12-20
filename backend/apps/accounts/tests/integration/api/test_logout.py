from django.urls import reverse
from rest_framework import status


# Vérifier la déconnexion et la fermeture de la session.
def test_logout_authenticated_user(api_client, csrf_token, user):
    # Arrange
    api_client.force_login(user)
    url = reverse("logout")

    # Act
    response = api_client.post(
        url,
        HTTP_X_CSRFTOKEN=csrf_token,
    )

    # Assert
    assert response.status_code == status.HTTP_204_NO_CONTENT

    # Vérifier que la session est fermée.
    me_response = api_client.get(reverse("current-user"))
    assert me_response.status_code == status.HTTP_200_OK
    assert me_response.json() is None


# Refuser la déconnexion d'un utilisateur non connecté.
def test_anonymous_user_cannot_logout(api_client, csrf_token):
    # Arrange
    url = reverse("logout")

    # Act
    response = api_client.post(
        url,
        HTTP_X_CSRFTOKEN=csrf_token,
    )

    # Assert
    assert response.status_code == status.HTTP_403_FORBIDDEN


# Refuser la déconnexion en l'absence du jeton CSRF.
def test_logout_without_csrf_token(api_client, csrf_token, user):
    # Arrange
    api_client.force_login(user)
    url = reverse("logout")

    # Act
    response = api_client.post(url)

    # Assert
    assert response.status_code == status.HTTP_403_FORBIDDEN


# Refuser la déconnexion avec un jeton CSRF invalide.
def test_logout_with_invalid_csrf_token(api_client, csrf_token, user):
    # Arrange
    api_client.force_login(user)
    url = reverse("logout")

    # Act
    response = api_client.post(
        url,
        HTTP_X_CSRFTOKEN="invalid-token",
    )

    # Assert
    assert response.status_code == status.HTTP_403_FORBIDDEN