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