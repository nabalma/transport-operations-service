from rest_framework import serializers

from apps.fleet.models import Carrier


class CarrierSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = Carrier
        fields = [
            "id",
            "name",
        ]


# --- Carrier 
class CarrierSerializer(serializers.ModelSerializer):
    vehicle_count = serializers.IntegerField(read_only=True)

    def validate_name(self, value):
        duplicate_exists = Carrier.objects.filter(
            name__iexact=value,
            is_deleted=False,
        ).exclude(
            pk=self.instance.pk if self.instance else None,
        ).exists()

        if duplicate_exists:
            raise serializers.ValidationError(
                "A carrier with this name already exists."
            )

        return value

    class Meta:
        model = Carrier
        fields = [
            "id",
            "name",
            "address",
            "contact_phone",
            "contact_email",
            "status",
            "vehicle_count",
            "created_at",
            "created_by",
            "updated_at",
            "updated_by",
            "is_deleted",
            "deleted_at",
            "deleted_by",
            "deleted_reason",
        ]
        read_only_fields = [
            "id",
            "vehicle_count",
            "created_at",
            "created_by",
            "updated_at",
            "updated_by",
            "is_deleted",
            "deleted_at",
            "deleted_by",
            "deleted_reason",
        ]


class CarrierCreateSerializer(CarrierSerializer):
    class Meta:
        model = Carrier
        fields = [
            "id",
            "name",
            "address",
            "contact_phone",
            "contact_email",
            "status",
        ]
        read_only_fields = [
            "id",
            "status",
        ]