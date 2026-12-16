# Configuration de la documentation OpenAPI.
SPECTACULAR_SETTINGS = {
    "ENUM_NAME_OVERRIDES": {
        "DefectStatusEnum": "apps.fleet.constants.DefectStatus",
        "VehicleMembershipStatusEnum": "apps.fleet.constants.VehicleMembershipStatus",
        "ValidationDecisionEnum": "apps.fleet.constants.ValidationDecision",
        "VehicleAvailabilityResultEnum": "apps.fleet.constants.VehicleAvailabilityResult",
    },
}