from rest_framework import serializers
from apps.fleet.models import Evidence



# -- EvidenceSummary
class EvidenceSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = Evidence
        fields = [
            "owner_type",
            "title",
            "file",
            "original_filename",
        ]