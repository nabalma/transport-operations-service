from rest_framework.permissions import SAFE_METHODS

from apps.accounts.constants import UserGroup
from apps.accounts.permissions import BaseGroupPermission


# -- VehiclePermission
class VehiclePermission(BaseGroupPermission):
    resource = "fleet.vehicles"

    def _get_allowed_groups(self, request, view):
        if request.method in SAFE_METHODS:
            return [
                UserGroup.SUPERVISOR,
                UserGroup.MANAGER,
                UserGroup.INSPECTOR,
                UserGroup.FLEET_MANAGER,
                UserGroup.OPERATIONS_MANAGER,
            ]

        if request.method in ["POST", "PUT", "PATCH", "DELETE"]:
            return [
                UserGroup.SUPERVISOR,
            ]

        return []

# -- VehicleAgePolicyConfigurationPermission
class VehicleAgePolicyConfigurationPermission(BaseGroupPermission):
    resource = "fleet.vehicle_age_policy_configurations"

    def _get_allowed_groups(self, request, view):
        if request.method in SAFE_METHODS:
            return [
                UserGroup.MANAGER,
                UserGroup.SUPERVISOR,
                UserGroup.FLEET_MANAGER,
                UserGroup.INSPECTOR,
                UserGroup.OPERATIONS_MANAGER,
                UserGroup.TRIP_MANAGER,
            ]

        return [
            UserGroup.MANAGER,
        ]



    
