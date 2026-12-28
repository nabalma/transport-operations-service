
from rest_framework.permissions import SAFE_METHODS

from apps.accounts.constants import UserGroup
from apps.accounts.permissions import BaseGroupPermission
from apps.fleet.constants import DefectCreationSource


# -- SubmitDefectReleaseRequestPermission
class SubmitDefectReleaseRequestPermission(BaseGroupPermission):
    resource = "fleet.defects"

    def _get_allowed_groups(self, request, view):
        if request.method in SAFE_METHODS:
            return [
                UserGroup.MANAGER,
                UserGroup.SUPERVISOR,
                UserGroup.INSPECTOR,
                UserGroup.FLEET_MANAGER,
            ]

        return [
            UserGroup.FLEET_MANAGER,
        ]



# -- DefectGenerateWorkOrderPermission
class DefectGenerateWorkOrderPermission(BaseGroupPermission):
    resource = "fleet.defects"

    def _get_allowed_groups(self, request, view):
        if request.method in SAFE_METHODS:
            return [
                UserGroup.MANAGER,
                UserGroup.SUPERVISOR,
                UserGroup.INSPECTOR,
                UserGroup.FLEET_MANAGER,
            ]

        return [
            UserGroup.FLEET_MANAGER,
        ]


# -- MaintenanceScheduleGenerateWorkOrderPermission
class MaintenanceScheduleGenerateWorkOrderPermission(BaseGroupPermission):
    resource = "fleet.maintenance_schedules"

    def _get_allowed_groups(self, request, view):
        if request.method in SAFE_METHODS:
            return [
                UserGroup.MANAGER,
                UserGroup.SUPERVISOR,
                UserGroup.INSPECTOR,
                UserGroup.FLEET_MANAGER,
            ]

        return [
            UserGroup.FLEET_MANAGER,
        ]




class ValidateDefectReleaseRequestPermission(BaseGroupPermission):
    resource = "fleet.defect_release_requests"

    def _get_allowed_groups(self, request, view):
        if request.method in SAFE_METHODS:
            return [
                UserGroup.MANAGER,
                UserGroup.SUPERVISOR,
                UserGroup.INSPECTOR,
                UserGroup.FLEET_MANAGER,
            ]
     
        return [
                UserGroup.INSPECTOR,
                UserGroup.SUPERVISOR,
        ]


    def has_object_permission(
        self,
        request,
        view,
        release_request,
    ):
        defect = release_request.defect

        # Le défaut vient d’une inspection :
        # seul un inspecteur peut valider.
        if defect.source_inspection_id is not None:
            return self._has_any_group(
                request,
                [
                    UserGroup.INSPECTOR,
                ],
            )

        # Le défaut a été créé manuellement par le Fleet Manager :
        # seul un superviseur peut valider.
        if defect.creation_source == DefectCreationSource.USER:
            return self._has_any_group(
                request,
                [
                    UserGroup.SUPERVISOR,
                ],
            )

        return False


class DefectReleaseRequestPermission(BaseGroupPermission):
    resource = "fleet.defect_release_requests"

    def _get_allowed_groups(self, request, view):
        if request.method in SAFE_METHODS:
            return [
                UserGroup.MANAGER,
                UserGroup.SUPERVISOR,
                UserGroup.INSPECTOR,
                UserGroup.FLEET_MANAGER,
            ]

        return [
            UserGroup.INSPECTOR,
        ]




# -- DefectPermission
class DefectPermission(BaseGroupPermission):
    resource = "fleet.defects"

    def _get_allowed_groups(self, request, view):
        if request.method in SAFE_METHODS:
            return [
                UserGroup.MANAGER,
                UserGroup.SUPERVISOR,
                UserGroup.INSPECTOR,
                UserGroup.FLEET_MANAGER,
                UserGroup.OPERATIONS_MANAGER
            ]

        return [
            UserGroup.FLEET_MANAGER,
        ]

