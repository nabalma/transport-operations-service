from django.db.models import Count, Q
from django_filters.rest_framework import DjangoFilterBackend
from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet

from apps.fleet.constants import VehicleStatus
from apps.fleet.filters import CarrierFilter
from apps.fleet.models import Carrier
from apps.fleet.pagination import CarrierPagination
from apps.fleet.permissions import CarrierPermission
from apps.fleet.serializers import CarrierCreateInputSerializer, CarrierSerializer

from .mixins import AuditUserMixin, SoftDeleteMixin


class CarrierViewSet(AuditUserMixin, SoftDeleteMixin, ModelViewSet):

    def get_serializer_class(self):
        if self.action == "create":
            return CarrierCreateInputSerializer
        return CarrierSerializer

    @extend_schema(
    request=CarrierCreateInputSerializer,
    responses={201: CarrierSerializer},
    )
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)

        response_serializer = CarrierSerializer(
            serializer.instance,
            context=self.get_serializer_context(),
        )

        headers = self.get_success_headers(response_serializer.data)

        return Response(
            response_serializer.data,
            status=status.HTTP_201_CREATED,
            headers=headers,
        )
    queryset = Carrier.objects.filter(is_deleted=False).annotate(
        vehicle_count=Count(
            "vehicles",
            filter=Q(
                vehicles__is_deleted=False,
                vehicles__status__in=[
                    VehicleStatus.ACTIVE,
                    VehicleStatus.AWAITING_FLEET_ENTRY,
                ],
            ),
        )
    ).order_by("name")
    
    serializer_class = CarrierSerializer
    permission_classes = [CarrierPermission]
    filter_backends = [DjangoFilterBackend]
    filterset_class = CarrierFilter
    pagination_class = CarrierPagination