from .availabilities import (
    VehicleAvailabilityEvaluationReasonViewSet,
    VehicleAvailabilityEvaluationViewSet,
)
from .carriers import CarrierViewSet
from .defects import (
    DefectReleaseRequestViewSet,
    DefectViewSet,
)
from .inspections import (
    InspectionChapterViewSet,
    InspectionCriterionResultViewSet,
    InspectionCriterionViewSet,
    InspectionScoringPolicyConfigurationViewSet,
    InspectionSectionViewSet,
    InspectionVersionViewSet,
    InspectionViewSet,
)
from .maintenances import (
    MaintenanceComponentViewSet,
    MaintenancePolicyViewSet,
    MaintenanceScheduleViewSet,
    MaintenanceWorkOrderItemViewSet,
    MaintenanceWorkOrderViewSet,
)
from .operations import (
    DowntimeCauseViewSet,
    DowntimeViewSet,
    ReturnToServiceViewSet,
)
from .vehicles import (
    TankerCompartmentViewSet,
    VehicleAgePolicyConfigurationViewSet,
    VehicleDocumentViewSet,
    VehicleMembershipRequestViewSet,
    VehicleMembershipViewSet,
    VehicleViewSet,
)

__all__ = [
    "CarrierViewSet",
   "MaintenancePolicyViewSet",
   "MaintenanceComponentViewSet",
   "MaintenanceWorkOrderItemViewSet",
   "MaintenanceWorkOrderViewSet",
   "MaintenanceScheduleViewSet",
    "DefectReleaseRequestViewSet",
    "DefectReleaseValidationViewSet",
    "DefectViewSet",
    "DowntimeViewSet",
    "DowntimeCauseViewSet",
    "InspectionChapterViewSet",
    "InspectionCriterionResultViewSet",
    "InspectionCriterionViewSet",
    "InspectionScoringPolicyConfigurationViewSet",
    "InspectionSectionViewSet",
    "InspectionVersionViewSet",
    "InspectionViewSet",
    "ReturnToServiceViewSet",
    "TankerCompartmentViewSet",
    "VehicleAgePolicyConfigurationViewSet",
    "VehicleAvailabilityEvaluationReasonViewSet",
    "VehicleAvailabilityEvaluationViewSet",
    "VehicleDocumentViewSet",
    "VehicleMembershipRequestViewSet",
    "VehicleMembershipViewSet",
    "VehicleViewSet",
]