from django.db.models import Count, Q
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.viewsets import ModelViewSet

from apps.fleet.constants import VehicleStatus
from apps.fleet.filters import CarrierFilter
from apps.fleet.models import Carrier
from apps.fleet.pagination import CarrierPagination
from apps.fleet.permissions import CarrierPermission
from apps.fleet.serializers import CarrierCreateSerializer, CarrierSerializer

from .mixins import AuditUserMixin, SoftDeleteMixin


class CarrierViewSet(AuditUserMixin, SoftDeleteMixin, ModelViewSet):

    def get_serializer_class(self):
                if self.action == "create":
                    return CarrierCreateSerializer
                return CarrierSerializer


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