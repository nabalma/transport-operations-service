# Configuration de la documentation OpenAPI.
SPECTACULAR_SETTINGS = {
    "ENUM_NAME_OVERRIDES": {
        "CarrierStatusEnum": "apps.fleet.constants.CarrierStatus",
        "VehicleStatusEnum": "apps.fleet.constants.VehicleStatus",
        "DefectStatusEnum": "apps.fleet.constants.DefectStatus",
        "VehicleMembershipStatusEnum": "apps.fleet.constants.VehicleMembershipStatus",
        "ValidationDecisionEnum": "apps.fleet.constants.ValidationDecision",
        "VehicleAvailabilityResultEnum": "apps.fleet.constants.VehicleAvailabilityResult",
        "DocumentTypesEnum": "apps.fleet.constants.VehicleDocumentType",
        "DocumentScopesEnum": "apps.fleet.constants.VehicleScope",
        "VehicleMembershipRequestStatusEnum": "apps.fleet.constants.VehicleMembershipRequestStatus",
    },
}