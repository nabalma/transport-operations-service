from django_filters.rest_framework import DjangoFilterBackend
from drf_spectacular.utils import (
    OpenApiParameter,
    OpenApiTypes,
    extend_schema,
)
from rest_framework import mixins, status
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.viewsets import GenericViewSet, ModelViewSet

from apps.fleet.filters import VehicleFilter
from apps.fleet.models import (
    TankerCompartment,
    VehicleAgePolicyConfiguration,
    VehicleDocument,
    VehicleMembership,
)
from apps.fleet.pagination import VehiclePagination
from apps.fleet.permissions import (
    VehicleAgePolicyConfigurationPermission,
    VehicleMembershipPermission,
    VehicleMembershipRequestPermission,
    VehiclePermission,
)
from apps.fleet.selectors import (
    list_active_fleet_carriers,
    list_active_fleet_vehicles,
    list_awaiting_fleet_entry_carriers,
    list_vehicle_membership_requests,
    list_vehicles,
    list_vehicles_awaiting_fleet_entry,
)
from apps.fleet.serializers import (
    TankerCompartmentSerializer,
    VehicleAgePolicyConfigurationSerializer,
    VehicleDocumentSerializer,
    VehicleMembershipRequestSerializer,
    VehicleMembershipRequestWithDocumentsInputSerializer,
    VehicleMembershipSerializer,
    VehicleSerializer,
)
from apps.fleet.serializers.availabilities import (
    VehicleAvailabilityEvaluationInputSerializer,
    VehicleAvailabilityEvaluationSerializer,
)
from apps.fleet.serializers.carriers import CarrierSummarySerializer
from apps.fleet.serializers.operations import DowntimeSerializer
from apps.fleet.serializers.vehicles import (
    ActiveFleetVehicleListResponseSerializer,
    AwaitingFleetEntryVehicleListResponseSerializer,
    VehicleApprovalDetailsSerializer,
    VehicleCreateSerializer,
    VehicleManualDowntimeInputSerializer,
    VehicleMembershipEligibleSummarySerializer,
)
from apps.fleet.services.availabilities import evaluate_vehicle_availability
from apps.fleet.services.downtimes import create_manual_downtime
from apps.fleet.services.membership import (
    approve_vehicle_membership_request,
    cancel_vehicle_membership_request,
    create_vehicle_membership_request,
    reject_vehicle_membership_request,
    submit_vehicle_membership_request,
)
from apps.fleet.services.vehicles import create_vehicle
from shared.downloads import download_file

from .mixins import AuditUserMixin, SoftDeleteMixin


class VehicleAgePolicyConfigurationViewSet(AuditUserMixin,ModelViewSet,):
    queryset = VehicleAgePolicyConfiguration.objects.all()
    serializer_class = VehicleAgePolicyConfigurationSerializer
    permission_classes = [VehicleAgePolicyConfigurationPermission]

    
       

class VehicleViewSet(
    AuditUserMixin,
    SoftDeleteMixin, 
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    GenericViewSet
):
   queryset = list_vehicles()
   serializer_class = VehicleSerializer
   permission_classes=[VehiclePermission]
   pagination_class = VehiclePagination

   filter_backends = [DjangoFilterBackend]
   filterset_class = VehicleFilter

   def get_serializer_class(self):
       if self.action == "create":
           return VehicleCreateSerializer

       return VehicleSerializer


   def perform_create(self, serializer):
        vehicle = create_vehicle(
            carrier=serializer.validated_data["carrier"],
            tractor_registration=serializer.validated_data["tractor_registration"],
            tractor_manufacture_year=serializer.validated_data["tractor_manufacture_year"],
            tanker_registration=serializer.validated_data["tanker_registration"],
            tanker_manufacture_year=serializer.validated_data["tanker_manufacture_year"],
            vehicle_coupling_start_date=serializer.validated_data["vehicle_coupling_start_date"],
            vehicle_coupling_end_date=serializer.validated_data.get("vehicle_coupling_end_date"),
            tanker_compartments=serializer.validated_data["tanker_compartments"],
            user=self.request.user,
        )
        serializer.instance = vehicle


   @extend_schema(
       operation_id="fleet_vehicles_awaiting_fleet_entry",
      responses=AwaitingFleetEntryVehicleListResponseSerializer,
       parameters=[
           OpenApiParameter(
               name="page",
               type=OpenApiTypes.INT,
               location=OpenApiParameter.QUERY,
               required=False,
           ),
           OpenApiParameter(
               name="page_size",
               type=OpenApiTypes.INT,
               location=OpenApiParameter.QUERY,
               required=False,
           ),
           OpenApiParameter(
                name="carrier",
                type=OpenApiTypes.UUID,
                location=OpenApiParameter.QUERY,
                required=False,
            ),
            OpenApiParameter(
                name="display_registration__icontains",
                type=OpenApiTypes.STR,
                location=OpenApiParameter.QUERY,
                required=False,
            ),
       ],
   )
   @action(
       detail=False,
       methods=["get"],
       url_path="awaiting-fleet-entry",
   )
   def awaiting_fleet_entry(self, request):
       vehicles = list_vehicles_awaiting_fleet_entry()
       vehicles = self.filter_queryset(vehicles)
       page = self.paginate_queryset(vehicles)

       if page is not None:
           serializer = VehicleMembershipEligibleSummarySerializer(
               page,
               many=True,
               context={"request": request},
           )

           response = self.get_paginated_response(serializer.data)

           response.data["filters"] = {
               "carriers": CarrierSummarySerializer(
                   list_awaiting_fleet_entry_carriers(),
                   many=True,
               ).data,
           }

           return response

       serializer = VehicleMembershipEligibleSummarySerializer(
           vehicles,
           many=True,
           context={"request": request},
       )

       return Response(
           {
               "results": serializer.data,
               "filters": {
                   "carriers": CarrierSummarySerializer(
                       list_awaiting_fleet_entry_carriers(),
                       many=True,
                   ).data,
               },
           },
           status=status.HTTP_200_OK,
       )

       

   

   @extend_schema(
        parameters=[
            OpenApiParameter(
                name="page",
                type=OpenApiTypes.INT,
                location=OpenApiParameter.QUERY,
                required=False,
            ),
            OpenApiParameter(
                name="page_size",
                type=OpenApiTypes.INT,
                location=OpenApiParameter.QUERY,
                required=False,
            ),
             OpenApiParameter(
            name="carrier",
            type=OpenApiTypes.UUID,
            location=OpenApiParameter.QUERY,
            required=False,
            ),
            OpenApiParameter(
                name="display_registration__icontains",
                type=OpenApiTypes.STR,
                location=OpenApiParameter.QUERY,
                required=False,
            ),
        ],
        responses=ActiveFleetVehicleListResponseSerializer,
   )
   @action(detail=False, methods=["get"], url_path="in-fleet")
   def in_fleet(self, request):
        queryset = list_active_fleet_vehicles()
        queryset = self.filter_queryset(queryset)

        page = self.paginate_queryset(queryset)

        if page is not None:
            serializer = self.get_serializer(page, many=True)
            response = self.get_paginated_response(serializer.data)

            response.data["filters"] = {
                "carriers": CarrierSummarySerializer(
                    list_active_fleet_carriers(),
                    many=True,
                ).data,
            }

            return response

        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

   @action(
    detail=True,
    methods=["post"],
    url_path="downtimes/manual",
    serializer_class=VehicleManualDowntimeInputSerializer,
    )
   def create_manual_downtime(
        self,
        request,
        pk=None,
    ):
        """
        Crée une immobilisation manuelle pour ce véhicule.
        """

        vehicle = self.get_object()

        serializer = self.get_serializer(
            data=request.data,
        )
        serializer.is_valid(
            raise_exception=True,
        )

        downtime = create_manual_downtime(
            vehicle=vehicle,
            reason=serializer.validated_data["reason"],
            start_date=serializer.validated_data.get(
                "start_date",
            ),
            user=request.user,
        )

        output_serializer = DowntimeSerializer(
            downtime,
        )

        return Response(
            output_serializer.data,
            status=status.HTTP_201_CREATED,
        )



   @action(
    detail=True,
    methods=["post"],
    url_path="evaluate-availability",
    serializer_class=VehicleAvailabilityEvaluationInputSerializer,

    )
   def evaluate_availability(
    self,
    request,
    pk=None,
    ):
            """
            Calcule et enregistre une nouvelle évaluation
            de disponibilité pour ce véhicule.
            """

            evaluation = evaluate_vehicle_availability(
                vehicle=self.get_object(),
                user=request.user,
            )

            serializer = VehicleAvailabilityEvaluationSerializer(
                evaluation,
            )

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED,
            )

class TankerCompartmentViewSet(AuditUserMixin,SoftDeleteMixin,ModelViewSet,):
    queryset = TankerCompartment.objects.filter(is_deleted=False)
    serializer_class = TankerCompartmentSerializer
    permission_classes=[VehiclePermission]
  

class VehicleMembershipViewSet(AuditUserMixin,SoftDeleteMixin,ModelViewSet,):
    queryset = VehicleMembership.objects.filter(is_deleted=False)
    serializer_class = VehicleMembershipSerializer
    permission_classes =[VehicleMembershipPermission]
  

class VehicleMembershipRequestViewSet(AuditUserMixin,SoftDeleteMixin,ModelViewSet,):
    queryset = list_vehicle_membership_requests()
    serializer_class = VehicleMembershipRequestSerializer
    permission_classes =[VehicleMembershipRequestPermission]
    parser_classes = [MultiPartParser, FormParser]


    def get_serializer_class(self):
        if self.action == "create":
            return VehicleMembershipRequestWithDocumentsInputSerializer

        if self.action == "retrieve":
            return VehicleApprovalDetailsSerializer

        return VehicleMembershipRequestSerializer


    @extend_schema(
        request=VehicleMembershipRequestWithDocumentsInputSerializer,
        responses=VehicleMembershipRequestSerializer,
    )
    def create(self, request, *args, **kwargs):
        input_serializer = self.get_serializer(data=request.data)
        input_serializer.is_valid(raise_exception=True)

        self.perform_create(input_serializer)

        response_serializer = VehicleMembershipRequestSerializer(
            input_serializer.instance,
        )

        headers = self.get_success_headers(response_serializer.data)

        return Response(
            response_serializer.data,
            status=status.HTTP_201_CREATED,
            headers=headers,
        )


    # action pour la creation de la request
    def perform_create(self, serializer):
        membership_request = create_vehicle_membership_request(
            vehicle_id=serializer.validated_data["vehicle"].id,
            requested_entry_date=serializer.validated_data["requested_entry_date"],
            membership_type=serializer.validated_data["membership_type"],
            documents=serializer.validated_data.get("documents", []),
            document_types=serializer.validated_data.get("document_types", []),
            document_scopes=serializer.validated_data.get("document_scopes", []),
            created_by=self.request.user,
        )

        serializer.instance = membership_request

    # Pour la soumission de la requete. Lurl devra etre
    # POST /api/fleet/vehicle-membership-requests/<id>/submit/
    @action(detail=True, methods=["post"])
    def submit(self, request, pk=None):
        membership_request = self.get_object()

        submitted_request = submit_vehicle_membership_request(
        membership_request_id=membership_request.id,
        submitted_by=request.user,
        )
        serializer = self.get_serializer(submitted_request)
        return Response(serializer.data,status=status.HTTP_200_OK,)
    
  # Pour lannulation de la requete. Lurl devra etre
    # POST /api/fleet/vehicle-membership-requests/<id>/cancel/
    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        membership_request = self.get_object()

        cancelled_request = cancel_vehicle_membership_request(
            membership_request_id=membership_request.id,
            cancelled_by=request.user,
        )

        serializer = self.get_serializer(cancelled_request)
        return Response(serializer.data,status=status.HTTP_200_OK,)
    

    @action(detail=True, methods=["post"])
    def approve(self, request, pk=None):
        membership_request = self.get_object()

        approved_request = approve_vehicle_membership_request(
        membership_request_id=membership_request.id,
        approved_by=request.user,
        decision_comment=request.data.get("decision_comment"),
        )

        serializer = self.get_serializer(approved_request)

        return Response(serializer.data,status=status.HTTP_200_OK,)


    @action(detail=True, methods=["post"])
    def reject(self, request, pk=None):
        membership_request = self.get_object()

        rejected_request = reject_vehicle_membership_request(
        membership_request_id=membership_request.id,
        rejected_by=request.user,
        decision_comment=request.data.get("decision_comment"),
        )

        serializer = self.get_serializer(rejected_request)
        return Response(serializer.data,status=status.HTTP_200_OK,)
 

class VehicleDocumentViewSet(AuditUserMixin,SoftDeleteMixin,ModelViewSet,):
    queryset = VehicleDocument.objects.filter(is_deleted=False)
    serializer_class = VehicleDocumentSerializer
    permission_classes=[VehiclePermission]

    # Télécharger le fichier justificatif du véhicule.
    @action(detail=True, methods=["get"], url_path="download")
    def download(self, request, pk=None):
        document = self.get_object()

        return download_file(
            file=document.file,
            original_filename=document.original_filename,
        )