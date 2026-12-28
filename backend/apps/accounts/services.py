from django.contrib.auth import authenticate, login
from rest_framework.exceptions import ValidationError

from apps.accounts.constants import Module
from apps.fleet.services.permissions import (
    get_accessible_menus as get_accessible_fleet_menus,
)
from apps.fleet.services.permissions import (
    get_accessible_permissions as get_accessible_fleet_permissions,
)
from apps.trips.services.permissions import (
    get_accessible_menus as get_accessible_trips_menus,
)

# Associer chaque module à sa fonction de récupération des menus accessibles.
MODULE_MENU_RESOLVERS = {
    Module.FLEET: get_accessible_fleet_menus,
    Module.TRIPS: get_accessible_trips_menus,
}

# Récupérer les menus accessibles pour chaque module.
def get_accessible_menus(user):
    menus = {}

    for module, get_menus in MODULE_MENU_RESOLVERS.items():
        accessible_menus = get_menus(user)

        if accessible_menus:
            menus[module] = accessible_menus

    return menus


# Récupérer les permissions accessibles pour chaque module.
def get_accessible_permissions(user):
    permissions = {}

    accessible_fleet_permissions = (
        get_accessible_fleet_permissions(user)
    )

    if accessible_fleet_permissions:
        permissions[Module.FLEET] = accessible_fleet_permissions

    return permissions



# Déduire les modules accessibles à partir des menus.
def get_accessible_modules(user):
    return list(get_accessible_menus(user))


# Vérifier les identifiants et ouvrir la session de l'utilisateur.
def login_user(request, username, password):
    user = authenticate(
        request=request,
        username=username,
        password=password,
    )
    if user is None:
        raise ValidationError(
            {
                "code": "INVALID_CREDENTIALS",
                "detail": "Identifiant ou mot de passe incorrect.",
            }
        )

    login(request, user)
    return user