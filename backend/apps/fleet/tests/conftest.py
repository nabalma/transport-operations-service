from datetime import date

import pytest

from apps.fleet import models




# Créer un utilisateur de test.
@pytest.fixture
def user(django_user_model):
    return django_user_model.objects.create_user(
        username="nabalma"
    )


# Créer un véhicule de test.
@pytest.fixture
def vehicle():
    carrier = models.Carrier.objects.create(
        name="Test Carrier"
    )

    return models.Vehicle.objects.create(
        carrier=carrier,
        tractor_registration="TEST-001",
        tanker_registration="TEST-002",
        tractor_manufacture_year=2020,
        tanker_manufacture_year=2021,
        vehicle_coupling_start_date=date(2024, 1, 1),
    )
