from apps.accounts.constants import TripsMenu
from apps.accounts.permissions import get_accessible_menus as resolve_menus
from apps.trips.permissions import TripPermission

# Associer chaque sous-menu à sa classe de permission.
TRIPS_PERMISSIONS = {
    TripsMenu.TRIPS: TripPermission,
}


# Vérifier si l'utilisateur peut consulter au moins un sous-menu.
def can_access_trips(user):
    return bool(get_accessible_menus(user))


# Récupérer les menus accessibles du module Trajets.
def get_accessible_menus(user):
    return resolve_menus(user, TRIPS_PERMISSIONS)