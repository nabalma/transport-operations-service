from enum import StrEnum


class UserGroup:
    INSPECTOR = "Inspector"
    SUPERVISOR = "Supervisor"
    FLEET_MANAGER = "Fleet Manager"
    TRIP_MANAGER = "Trip Manager"
    MANAGER = "Manager"
    OPERATIONS_MANAGER = "Operations Manager"


# Identifiants des modules métier disponibles dans l'application.
class Module(StrEnum):
    FLEET = "fleet"
    TRIPS = "trips"


# Identifiants des menus métier du module Flotte.
class FleetMenu(StrEnum):
    # Gestion du parc
    CARRIERS = "carriers"
    VEHICLES = "vehicles"
    VEHICLE_DOCUMENTS = "vehicle_documents"
    MEMBERSHIPS = "memberships"

    # Contrôle
    INSPECTIONS = "inspections"
    DEFECTS = "defects"

    # Exploitation
    PREVENTIVE_MAINTENANCE = "preventive_maintenance"
    CORRECTIVE_MAINTENANCE = "corrective_maintenance"
    MAINTENANCE_HISTORY = "maintenance_history"
    DOWNTIMES = "downtimes"
    AVAILABILITY = "availability"

    # Configuration
    SETTINGS = "settings"


# Identifiants des menus du module Trajets.
class TripsMenu(StrEnum):
    TRIPS = "trips"


# Associer chaque module à son catalogue complet de menus.
MODULE_MENU_CATALOGS = {
    Module.FLEET: FleetMenu,
    Module.TRIPS: TripsMenu,
}