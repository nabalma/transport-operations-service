from apps.fleet.permissions import VehiclePermission
from apps.fleet.permissions import DefectPermission
from types import SimpleNamespace


# Associer chaque sous-menu à sa classe de permission.
FLEET_PERMISSIONS = {
    "vehicles": VehiclePermission,
    "defects": DefectPermission,
}


# Vérifier si l'utilisateur peut consulter une liste.
def can_list(user, permission_class):
    request = SimpleNamespace(user=user, method="GET")
    view = SimpleNamespace(action="list")
    permission = permission_class()
    return permission.has_permission(request, view)


# Vérifier si l'utilisateur peut consulter au moins un sous-menu.
def can_access_fleet(user):
    return bool(get_accessible_menus(user))

# Récupérer les sous-menus accessibles à l'utilisateur.
def get_accessible_menus(user):
    menus = []

    for name, permission_class in FLEET_PERMISSIONS.items():
        if can_list(user, permission_class):
            menus.append(name)

    return menus