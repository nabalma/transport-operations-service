from django.contrib.auth import authenticate, login
from rest_framework.exceptions import ValidationError

from apps.accounts.constants import Module
from apps.fleet.services.permissions import can_access_fleet
from apps.trips.services.permissions import can_access_trips

# Associer chaque module à sa fonction de vérification d'accès.
MODULE_ACCESS_CHECKS = {
    Module.FLEET: can_access_fleet,
    Module.TRIPS: can_access_trips,
}

# Récupérer les modules accessibles à l'utilisateur.
def get_accessible_modules(user):
    modules = []

    for name, can_access in MODULE_ACCESS_CHECKS.items():
        if can_access(user):
            modules.append(name)

    return modules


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