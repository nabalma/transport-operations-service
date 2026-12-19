import pytest
from django.conf import settings
from django.urls import reverse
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