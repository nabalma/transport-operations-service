from apps.fleet.services.permissions import can_access_fleet

# Associer chaque module à sa fonction de vérification d'accès.
MODULE_ACCESS_CHECKS = {
    "fleet": can_access_fleet,
}


# Récupérer les modules accessibles à l'utilisateur.
def get_accessible_modules(user):
    modules = []

    for name, can_access in MODULE_ACCESS_CHECKS.items():
        if can_access(user):
            modules.append(name)

    return modules