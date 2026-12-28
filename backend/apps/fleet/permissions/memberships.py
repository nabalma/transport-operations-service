from rest_framework.permissions import SAFE_METHODS

from apps.accounts.constants import UserGroup
from apps.accounts.permissions import BaseGroupPermission


# -- VehicleMembershipPermission
class VehicleMembershipPermission(BaseGroupPermission):
    resource = "fleet.vehicle_memberships"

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


# -- VehicleMembershipRequestPermission
class VehicleMembershipRequestPermission(BaseGroupPermission):
    resource = "fleet.vehicle_membership_requests"
    
    def _get_allowed_groups(self, request, view):

        if request.method in SAFE_METHODS:
            return [
                UserGroup.MANAGER,
                UserGroup.SUPERVISOR,
                UserGroup.OPERATIONS_MANAGER,
            ]
        if view.action == "create":
            return [UserGroup.SUPERVISOR]

        if view.action in ["approve", "reject"]:
            return [UserGroup.MANAGER]

        return [
            UserGroup.MANAGER,
            UserGroup.SUPERVISOR,
        ]

    def has_object_permission(self, request, view, obj):
        if view.action == "cancel":
            return obj.created_by == request.user

        return True
