from datetime import date

import pytest

from apps.fleet.constants import (
    VehicleMembershipRequestStatus,
    VehicleMembershipType,
    VehicleStatus,
)
from apps.fleet.models import Carrier, Vehicle, VehicleMembershipRequest
from apps.fleet.services.membership import reject_vehicle_membership_request


@pytest.mark.django_db
def test_rejecting_membership_request_marks_vehicle_as_entry_rejected(
    django_user_model,
):
    manager = django_user_model.objects.create_user(username="manager")
    carrier = Carrier.objects.create(name="Test Carrier")
    vehicle = Vehicle.objects.create(
        carrier=carrier,
        tractor_registration="TEST-001",
        tanker_registration="TEST-002",
        tractor_manufacture_year=2020,
        tanker_manufacture_year=2021,
        vehicle_coupling_start_date=date(2024, 1, 1),
        status=VehicleStatus.AWAITING_FLEET_ENTRY,
    )
    request = VehicleMembershipRequest.objects.create(
        vehicle=vehicle,
        requested_entry_date=date(2026, 1, 1),
        membership_type=VehicleMembershipType.SPOT,
        status=VehicleMembershipRequestStatus.PENDING,
        created_by=manager,
        updated_by=manager,
    )

    reject_vehicle_membership_request(
        membership_request_id=request.id,
        rejected_by=manager,
        decision_comment="Documents incomplets",
    )

    vehicle.refresh_from_db()
    request.refresh_from_db()

    assert request.status == VehicleMembershipRequestStatus.REJECTED
    assert vehicle.status == VehicleStatus.ENTRY_REJECTED
    assert request.decided_by == manager
    assert request.decision_comment == "Documents incomplets"