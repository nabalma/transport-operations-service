from rest_framework.permissions import SAFE_METHODS

from apps.accounts.constants import UserGroup
from apps.accounts.permissions import BaseGroupPermission


class DowntimePermission(BaseGroupPermission):
    resource = "fleet.downtimes"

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
             UserGroup.INSPECTOR,
        ]

class ReturnToServicePermission(BaseGroupPermission):
    resource = "fleet.return_to_services"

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
            UserGroup.SUPERVISOR,
        ]