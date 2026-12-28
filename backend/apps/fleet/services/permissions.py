from types import SimpleNamespace

from apps.accounts.constants import FleetMenu
from apps.accounts.permissions import get_accessible_menus as resolve_menus
from apps.fleet.permissions import (
    CarrierPermission,
    DefectPermission,
    DefectReleaseRequestPermission,
    DowntimePermission,
    InspectionConfigurationPermission,
    InspectionPermission,
    MaintenancePolicyPermission,
    MaintenanceWorkOrderPermission,
    ReturnToServicePermission,
    VehicleAgePolicyConfigurationPermission,
    VehicleAvailabilityEvaluationPermission,
    VehicleMembershipPermission,
    VehicleMembershipRequestPermission,
    VehiclePermission,
)

# Associer chaque menu aux permissions nécessaires à sa visibilité.
FLEET_PERMISSIONS = {
    # Gestion du parc
    FleetMenu.CARRIERS: CarrierPermission,
    FleetMenu.VEHICLES: VehiclePermission,
    FleetMenu.VEHICLE_DOCUMENTS: VehiclePermission,
    FleetMenu.MEMBERSHIPS: (
        VehicleMembershipPermission
        | VehicleMembershipRequestPermission
    ),

    # Contrôle
    FleetMenu.INSPECTIONS: InspectionPermission,
    FleetMenu.DEFECTS: (
        DefectPermission
        | DefectReleaseRequestPermission
    ),

    # Exploitation
    FleetMenu.PREVENTIVE_MAINTENANCE: MaintenanceWorkOrderPermission,
    FleetMenu.CORRECTIVE_MAINTENANCE: MaintenanceWorkOrderPermission,
    FleetMenu.MAINTENANCE_HISTORY: MaintenanceWorkOrderPermission,
    FleetMenu.DOWNTIMES: (
        DowntimePermission
        | ReturnToServicePermission
    ),
    FleetMenu.AVAILABILITY: VehicleAvailabilityEvaluationPermission,

    # Configuration
    FleetMenu.SETTINGS: (
        VehicleAgePolicyConfigurationPermission
        | InspectionConfigurationPermission
        | MaintenancePolicyPermission
    ),
}

# Vérifier si l'utilisateur peut consulter au moins un sous-menu.
def can_access_fleet(user):
    return bool(get_accessible_menus(user))


# Récupérer les menus accessibles du module Flotte.
def get_accessible_menus(user):
    return resolve_menus(user, FLEET_PERMISSIONS)


# Actions CRUD standard utilisées par les ViewSets DRF.
STANDARD_ACTIONS = (
    "list",
    "retrieve",
    "create",
    "update",
    "partial_update",
    "destroy",
)

# Méthodes HTTP correspondant aux actions CRUD standard.
ACTION_METHODS = {
    "list": "GET",
    "retrieve": "GET",
    "create": "POST",
    "update": "PUT",
    "partial_update": "PATCH",
    "destroy": "DELETE",
}


# Construire le catalogue des permissions Fleet disponibles.
def get_permission_catalog():
    """
    Retourne les ressources et actions exposées par le backend Fleet.
    """
    from apps.fleet.urls import router

    permissions = {}

    for prefix, viewset, basename in router.registry:
        permission_classes = getattr(viewset, "permission_classes", [])

        resource = next(
            (
                getattr(permission_class, "resource", None)
                for permission_class in permission_classes
                if getattr(permission_class, "resource", None)
            ),
            None,
        )

        available_actions = [
            action
            for action in STANDARD_ACTIONS
            if hasattr(viewset, action)
        ]

        custom_action_permissions = {}
        custom_action_methods = {}

        for action in viewset.get_extra_actions():
            action_name = action.__name__
            available_actions.append(action_name)

         
            custom_action_permissions[action_name] = (
                action.kwargs.get(
                    "permission_classes",
                    permission_classes,
                )
            )

            custom_action_methods[action_name] = list(
                action.mapping.keys()
            )

        permissions[prefix] = {
            "resource": resource,
            "basename": basename,
            "permission_classes": permission_classes,
            "actions": available_actions,
            "custom_action_permissions": custom_action_permissions,
            "custom_action_methods": custom_action_methods,
        }

    return permissions



# Récupérer les permissions Fleet accessibles par un utilisateur.
def get_accessible_permissions(user):
    catalog = get_permission_catalog()
    accessible_permissions = {}

    for prefix, permission_data in catalog.items():
        accessible_actions = []

        for action in permission_data["actions"]:
            if action in permission_data["custom_action_permissions"]:
                permission_classes = (
                    permission_data["custom_action_permissions"][action]
                )
                method = (
                    permission_data["custom_action_methods"][action][0].upper()
                )
            else:
                permission_classes = permission_data["permission_classes"]
                method = ACTION_METHODS[action]

            request = SimpleNamespace(
                user=user,
                method=method,
            )
            view = SimpleNamespace(action=action)

            if all(
                permission_class().has_permission(request, view)
                for permission_class in permission_classes
            ):
                accessible_actions.append(action)

            if accessible_actions:
                accessible_permissions[prefix] = {
                    "resource": permission_data["resource"],
                    "actions": accessible_actions,
                }

    return accessible_permissions