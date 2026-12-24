from apps.accounts.permissions import get_accessible_menus as resolve_menus
from apps.fleet.permissions import DefectPermission, VehiclePermission

# Associer chaque sous-menu à sa classe de permission.
FLEET_PERMISSIONS = {
    "vehicles": VehiclePermission,
    "defects": DefectPermission,
}


# Vérifier si l'utilisateur peut consulter au moins un sous-menu.
def can_access_fleet(user):
    return bool(get_accessible_menus(user))


# Récupérer les menus accessibles du module Flotte.
def get_accessible_menus(user):
    return resolve_menus(user, FLEET_PERMISSIONS)