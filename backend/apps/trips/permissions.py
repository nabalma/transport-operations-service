from rest_framework.permissions import SAFE_METHODS

from apps.accounts.constants import UserGroup
from apps.accounts.permissions import BaseGroupPermission


# Gérer les permissions relatives aux trajets.
class TripPermission(BaseGroupPermission):

    def _get_allowed_groups(self, request, view):
        if request.method in SAFE_METHODS:
            return [
                UserGroup.INSPECTOR,
                UserGroup.TRIP_MANAGER,
                UserGroup.SUPERVISOR,
                UserGroup.MANAGER,
                UserGroup.OPERATIONS_MANAGER,
            ]

        return []