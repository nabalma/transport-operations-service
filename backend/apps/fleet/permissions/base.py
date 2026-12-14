# -- BaseGroupPermission
from rest_framework.permissions import IsAuthenticated



class BaseGroupPermission(IsAuthenticated):

    def _has_any_group(self, request, allowed_groups):
        return request.user.groups.filter(
            name__in=allowed_groups
        ).exists()

    def has_permission(self, request, view):
        if not super().has_permission(request, view):
            return False

        allowed_groups = self._get_allowed_groups(request, view)

        return self._has_any_group(request, allowed_groups)

    def _get_allowed_groups(self, request, view):
        raise NotImplementedError(
            "Subclasses must implement _get_allowed_groups()"
        )
