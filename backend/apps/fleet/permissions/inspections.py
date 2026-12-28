from rest_framework.permissions import SAFE_METHODS

from apps.accounts.constants import UserGroup
from apps.accounts.permissions import BaseGroupPermission

# -- InspectionPermission


class InspectionPermission(BaseGroupPermission):
    resource = "fleet.inspections"

    def _get_allowed_groups(self, request, view):
        if request.method in SAFE_METHODS:
            return [UserGroup.INSPECTOR,UserGroup.SUPERVISOR,UserGroup.FLEET_MANAGER,UserGroup.OPERATIONS_MANAGER]

        if request.method == "POST":
            return [UserGroup.INSPECTOR,UserGroup.SUPERVISOR,]

        if request.method in ["PUT", "PATCH", "DELETE"]:
            return [UserGroup.INSPECTOR,]

        return []


# -- InspectionConfigurationPermission
class InspectionConfigurationPermission(BaseGroupPermission):
    resource = "fleet.inspection_scoring_policies"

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

        return [UserGroup.SUPERVISOR,]