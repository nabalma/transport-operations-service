from types import SimpleNamespace

from rest_framework.permissions import IsAuthenticated


# -- BaseGroupPermission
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




# Vérifier si l'utilisateur peut consulter une liste.
def can_list(user, permission_class):
    request = SimpleNamespace(user=user, method="GET")
    view = SimpleNamespace(action="list")
    permission = permission_class()
    return permission.has_permission(request, view)


# Récupérer les menus accessibles selon les permissions du module.
def get_accessible_menus(user, permissions):
    menus = []

    for name, permission_class in permissions.items():
        if can_list(user, permission_class):
            menus.append(name)

    return menus


