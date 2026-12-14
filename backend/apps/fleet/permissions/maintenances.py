from apps.fleet.permissions import BaseGroupPermission
from rest_framework.permissions import SAFE_METHODS
from apps.fleet.constants import UserGroup


# -- MaintenancePolicyPermission
class MaintenancePolicyPermission(BaseGroupPermission):

    def _get_allowed_groups(self, request, view):
        if request.method in SAFE_METHODS:
            return [
                UserGroup.SUPERVISOR,
                UserGroup.MANAGER,
                UserGroup.FLEET_MANAGER,
                UserGroup.INSPECTOR,
            ]

        return [
            UserGroup.SUPERVISOR,
            UserGroup.MANAGER,
        ]

class MaintenanceWorkOrderPermission(BaseGroupPermission):

    def _get_allowed_groups(self, request, view):
        if request.method in SAFE_METHODS:
            return [
                UserGroup.SUPERVISOR,
                UserGroup.MANAGER,
                UserGroup.FLEET_MANAGER,
                UserGroup.INSPECTOR,
            ]

        return [
            UserGroup.FLEET_MANAGER,
        ]