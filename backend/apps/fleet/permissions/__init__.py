
from .availabilities import (
    VehicleAvailabilityEvaluationPermission,
    VehicleAvailabilityEvaluationReasonPermission,
)
from .carriers import (
    CarrierPermission,
)
from .defects import (
    DefectGenerateWorkOrderPermission,
    DefectPermission,
    DefectReleaseRequestPermission,
    MaintenanceScheduleGenerateWorkOrderPermission,
    SubmitDefectReleaseRequestPermission,
    ValidateDefectReleaseRequestPermission,
)
from .inspections import InspectionConfigurationPermission, InspectionPermission
from .maintenances import (
    MaintenancePolicyPermission,
    MaintenanceWorkOrderPermission,
)
from .memberships import (
    VehicleMembershipPermission,
    VehicleMembershipRequestPermission,
)
from .operations import (
    DowntimePermission,
    ReturnToServicePermission,
)
from .vehicles import (
    VehicleAgePolicyConfigurationPermission,
    VehiclePermission,
)

__all__ = [
    # Carriers
    "CarrierPermission",

    # Inspections
    "InspectionPermission",
    "InspectionConfigurationPermission",


    # Maintenances
    "MaintenancePolicyPermission",
    "MaintenanceWorkOrderPermission",


    # Operations
    "DowntimePermission",
    "ReturnToServicePermission",


    # Memberships
    "VehicleMembershipPermission",
    "VehicleMembershipRequestPermission",


    # VehicleAvailabilityEvaluations
    "VehicleAvailabilityEvaluationPermission",
    "VehicleAvailabilityEvaluationReasonPermission",


    # Defects
    "SubmitDefectReleaseRequestPermission",
    "DefectGenerateWorkOrderPermission",
    "MaintenanceScheduleGenerateWorkOrderPermission",
    "ValidateDefectReleaseRequestPermission",
    "DefectReleaseRequestPermission",
    "DefectPermission",


    # Vehicles
    "VehiclePermission",
    "VehicleAgePolicyConfigurationPermission",

]