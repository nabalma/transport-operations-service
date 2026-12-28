from rest_framework.permissions import SAFE_METHODS

from apps.accounts.constants import UserGroup
from apps.accounts.permissions import BaseGroupPermission


# -- MaintenancePolicyPermission
class MaintenancePolicyPermission(BaseGroupPermission):
    resource = "fleet.maintenance_policies"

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
            UserGroup.SUPERVISOR,
            UserGroup.MANAGER,
        ]


class MaintenanceWorkOrderPermission(BaseGroupPermission):
    resource = "fleet.maintenance_work_orders"
    
    def _get_allowed_groups(self, request, view):
        if request.method in SAFE_METHODS:
            return [
                UserGroup.SUPERVISOR,
                UserGroup.MANAGER,
                UserGroup.FLEET_MANAGER,
                UserGroup.INSPECTOR,
                UserGroup.OPERATIONS_MANAGER,
                UserGroup.TRIP_MANAGER,
            ]

        return [
            UserGroup.FLEET_MANAGER,
        ]
