from apps.accounts.constants import TripsMenu
from apps.trips.services.permissions import TRIPS_PERMISSIONS


# Vérifier que chaque menu du catalogue possède une permission associée.
def test_all_trips_menus_have_permissions():
    # Arrange
    declared_menus = set(TripsMenu)
    configured_menus = set(TRIPS_PERMISSIONS)

    # Assert
    assert declared_menus == configured_menus