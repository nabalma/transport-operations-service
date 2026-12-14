from apps.fleet.permissions import BaseGroupPermission
from rest_framework.permissions import SAFE_METHODS
from apps.fleet.constants import UserGroup



# -- VehiclePermission
class VehiclePermission(BaseGroupPermission):

    def _get_allowed_groups(self, request, view):
        if request.method in SAFE_METHODS:
            return [
                UserGroup.SUPERVISOR,
                UserGroup.MANAGER,
                UserGroup.INSPECTOR,
                UserGroup.FLEET_MANAGER,
            ]

        if request.method in ["POST", "PUT", "PATCH", "DELETE"]:
            return [
                UserGroup.SUPERVISOR,
            ]

        return []

# -- VehicleAgePolicyConfigurationPermission
class VehicleAgePolicyConfigurationPermission(BaseGroupPermission):

    def _get_allowed_groups(self, request, view):
        if request.method in SAFE_METHODS:
            return [
                UserGroup.MANAGER,
                UserGroup.SUPERVISOR,
                UserGroup.FLEET_MANAGER
            ]

        return [
            UserGroup.MANAGER,
        ]



    
