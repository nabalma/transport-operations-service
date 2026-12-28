from rest_framework.permissions import SAFE_METHODS

from apps.accounts.constants import UserGroup
from apps.accounts.permissions import BaseGroupPermission


# -- CarrierPermission
class CarrierPermission(BaseGroupPermission):
    resource = "fleet.carriers"

    def _get_allowed_groups(self, request, view):
        if request.method in SAFE_METHODS:
            return [
                UserGroup.MANAGER,
                UserGroup.SUPERVISOR,
                UserGroup.INSPECTOR,
                UserGroup.FLEET_MANAGER,
                UserGroup.OPERATIONS_MANAGER,
                UserGroup.TRIP_MANAGER,
            ]

        return [
            UserGroup.MANAGER,
        ]
