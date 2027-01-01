from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers
from rest_framework.reverse import reverse

from apps.fleet.constants import (
    VehicleDocumentType,
    VehicleMembershipRequestStatus,
    VehicleMembershipType,
    VehicleScope,
    VehicleStatus,
)
from apps.fleet.models import (
    TankerCompartment,
    Vehicle,
    VehicleAgePolicyConfiguration,
    VehicleDocument,
    VehicleMembership,
    VehicleMembershipRequest,
)

from .carriers import CarrierSummarySerializer


#---VehicleSummary
class VehicleSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = Vehicle
        fields = [
            "id",
            "display_registration",
            "status",
        ]

# -- TankerCompartmentSummary
class TankerCompartmentSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = TankerCompartment
        fields = [
            "compartment_number",
            "capacity_liters",
        ]

# -- VehicleMembershipSummary
class VehicleMembershipSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = VehicleMembership
        fields = [
            "membership_type",
            "status",
            "entry_date",
        ]


class VehicleMembershipRequestSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = VehicleMembershipRequest
        fields = [
            "id",
            "requested_entry_date",
            "membership_type",
            "status",
        ]




class VehicleMembershipEligibleSummarySerializer(serializers.ModelSerializer):
    carrier = CarrierSummarySerializer(read_only=True)
    tanker_compartments = TankerCompartmentSummarySerializer(
        many=True,
        read_only=True,
    )
    open_membership_request = serializers.SerializerMethodField()

    @extend_schema_field(
    VehicleMembershipRequestSummarySerializer(allow_null=True),
    )
    def get_open_membership_request(self, vehicle):
        membership_request = (
            vehicle.membership_requests
            .filter(
                status=VehicleMembershipRequestStatus.PENDING,
                is_deleted=False,
            )
            .first()
        )

        if membership_request is None:
            return None

        return VehicleMembershipRequestSummarySerializer(
            membership_request,
        ).data

    class Meta:
        model = Vehicle
        fields = [
            "id",
            "display_registration",
            "carrier",
            "status",
            "tanker_compartments",
            "open_membership_request",
        ]
  



# -- VehicleDocumentSummary
class VehicleDocumentSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = VehicleDocument
        fields = [
            "document_type",
            "expires_at",
        ]



# -- VehicleAgePolicyConfiguration
class VehicleAgePolicyConfigurationSerializer(serializers.ModelSerializer):

    class Meta:
        model = VehicleAgePolicyConfiguration
        fields = "__all__"
        read_only_fields = [
            "created_at",
            "created_by",
            "updated_at",
            "updated_by",
        ]

# -- Vehicle 
class VehicleSerializer(serializers.ModelSerializer):
    tanker_compartments = TankerCompartmentSummarySerializer(many=True,read_only=True,)
    vehicle_memberships=VehicleMembershipSummarySerializer(many=True,read_only=True,)
    documents = VehicleDocumentSummarySerializer(many=True,read_only=True,)
    
    class Meta:
        model = Vehicle
        fields = "__all__"
        read_only_fields = [
            "id",
            "display_registration",
            "status",
            "created_at",
            "created_by",
            "updated_at",
            "updated_by",
            "is_deleted",
            "deleted_at",
            "deleted_by",
            "deleted_reason",
        ]


# -- Compartiements 
class TankerCompartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = TankerCompartment
        fields = "__all__"

        read_only_fields = [
            "id",
            "created_at",
            "created_by",
            "updated_at",
            "updated_by",
            "is_deleted",
            "deleted_at",
            "deleted_by",
        ]

# -- Compartiements (Input)
class TankerCompartmentInputSerializer(serializers.ModelSerializer):
    class Meta:
        model = TankerCompartment
        fields = [
            "compartment_number",
            "capacity_liters",
        ]

# -- Vehicle create
class VehicleCreateSerializer(VehicleSerializer):
    tanker_compartments = TankerCompartmentInputSerializer(
        many=True,
        allow_empty=False,
        write_only=True,
    )



# -- FleetMembership
class VehicleMembershipSerializer(serializers.ModelSerializer):
    class Meta:
        model = VehicleMembership
        fields = "__all__"

        read_only_fields = [
            "id",
            "created_at",
            "created_by",
            "updated_at",
            "updated_by",
            "is_deleted",
            "deleted_at",
            "deleted_by",
        ]

@extend_schema_field(OpenApiTypes.BINARY)
class MembershipDocumentFileField(serializers.FileField):
    pass

# -- VehicleMembershipRequestWithDocumentsInputSerializer
class VehicleMembershipRequestWithDocumentsInputSerializer(serializers.Serializer):
    vehicle = serializers.PrimaryKeyRelatedField(
        queryset=Vehicle.objects.filter(
            is_deleted=False,
            status=VehicleStatus.AWAITING_FLEET_ENTRY,
        )
    )
    requested_entry_date = serializers.DateField()
    membership_type = serializers.ChoiceField(
        choices=VehicleMembershipType.choices,
    )
    documents = serializers.ListField(
        child=MembershipDocumentFileField(),
        required=False,
        allow_empty=True,
    )
    document_types = serializers.ListField(
        child=serializers.ChoiceField(
            choices=VehicleDocumentType.choices,
        ),
        required=False,
        allow_empty=True,
    )
    document_scopes = serializers.ListField(
        child=serializers.ChoiceField(
            choices=VehicleScope.choices,
        ),
        required=False,
        allow_empty=True,
    )

    def validate(self, attrs):
        documents = attrs.get("documents", [])
        document_types = attrs.get("document_types", [])
        document_scopes = attrs.get("document_scopes", [])

        if not documents and (document_types or document_scopes):
            raise serializers.ValidationError(
                "Document metadata cannot be provided without documents."
            )

        if not (
            len(documents)
            == len(document_types)
            == len(document_scopes)
        ):
            raise serializers.ValidationError(
                "Each document must have one type and one scope."
            )

        return attrs

#VehicleMembershipRequestSerializer
class VehicleMembershipRequestSerializer(serializers.ModelSerializer):
    carrier = CarrierSummarySerializer(
        source="vehicle.carrier",
        read_only=True,
    )

    class Meta:
        model = VehicleMembershipRequest
        fields = "__all__"

        read_only_fields = [
            "id",
            "created_at",
            "created_by",
            "updated_at",
            "updated_by",
            "is_deleted",
            "deleted_at",
            "deleted_by",
        ]

    def to_representation(self, instance):
        representation = super().to_representation(instance)

        representation["vehicle"] = VehicleSummarySerializer(
            instance.vehicle
        ).data

        return representation



# -- VehicleDocument
class VehicleDocumentSerializer(serializers.ModelSerializer):

    # Remplacer l'URL directe par une URL de téléchargement protégée.
    def to_representation(self, instance):
        data = super().to_representation(instance)

        if instance.file:
            data["file"] = reverse(
                "vehicle-document-download",
                kwargs={"pk": instance.pk},
                request=self.context.get("request"),
            )

        return data
    class Meta:
        model = VehicleDocument
        fields = "__all__"

        read_only_fields = [
            "id",
            "created_at",
            "created_by",
            "updated_at",
            "updated_by",
            "is_deleted",
            "deleted_at",
            "deleted_by",
        ]


# -------------------------------------------------------------------
# Détails du véhicule affichés à l'approbateur
# -------------------------------------------------------------------
class VehicleApprovalVehicleSerializer(serializers.ModelSerializer):
    carrier = CarrierSummarySerializer(read_only=True)
    tanker_compartments = TankerCompartmentSummarySerializer(
        many=True,
        read_only=True,
    )

    class Meta:
        model = Vehicle
        fields = [
            "id",
            "display_registration",
            "tractor_registration",
            "tanker_registration",
            "tractor_manufacture_year",
            "tanker_manufacture_year",
            "status",
            "tanker_compartments",
            "carrier",
        ]


# -------------------------------------------------------------------
# Dossier complet d'une demande d'entrée en flotte
# Utilisé lors de la consultation par l'approbateur.
# -------------------------------------------------------------------
class VehicleApprovalDetailsSerializer(serializers.ModelSerializer):
    carrier = CarrierSummarySerializer(
        source="vehicle.carrier",
        read_only=True,
    )
    vehicle = VehicleApprovalVehicleSerializer(
        read_only=True,
    )
    documents = VehicleDocumentSerializer(
        source="vehicle.documents",
        many=True,
        read_only=True,
    )

    class Meta:
        model = VehicleMembershipRequest
        fields = [
            "id",
            "carrier",
            "vehicle",
            "requested_entry_date",
            "membership_type",
            "status",
            "created_at",
            "documents",
        ]
        read_only_fields = fields

class VehicleManualDowntimeInputSerializer(
    serializers.Serializer,
):
    """
    Valide les données nécessaires à l’immobilisation
    manuelle d’un véhicule donné.
    """

    reason = serializers.CharField(
        allow_blank=False,
        trim_whitespace=True,
    )

    start_date = serializers.DateTimeField(
        required=False,
        allow_null=True,
    )


class ActiveFleetVehicleListFiltersSerializer(serializers.Serializer):
    carriers = CarrierSummarySerializer(
        many=True,
        read_only=True,
    )


class ActiveFleetVehicleListResponseSerializer(serializers.Serializer):
    count = serializers.IntegerField()
    next = serializers.URLField(
        allow_null=True,
        required=False,
    )
    previous = serializers.URLField(
        allow_null=True,
        required=False,
    )
    results = VehicleSerializer(
        many=True,
        read_only=True,
    )
    filters = ActiveFleetVehicleListFiltersSerializer(
        read_only=True,
    )


class AwaitingFleetEntryVehicleListFiltersSerializer(serializers.Serializer):
    carriers = CarrierSummarySerializer(
        many=True,
        read_only=True,
    )


class AwaitingFleetEntryVehicleListResponseSerializer(serializers.Serializer):
    count = serializers.IntegerField()
    next = serializers.URLField(
        allow_null=True,
        required=False,
    )
    previous = serializers.URLField(
        allow_null=True,
        required=False,
    )
    results = VehicleMembershipEligibleSummarySerializer(
        many=True,
        read_only=True,
    )
    filters = AwaitingFleetEntryVehicleListFiltersSerializer(
        read_only=True,
    )