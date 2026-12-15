from rest_framework import serializers
from apps.fleet.models import Evidence



# -- EvidenceSummary
class EvidenceSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = Evidence
        fields = [
            "owner_type",
            "file",
            "original_filename",
        ]


# Formulaire d'ajout de pièces justificatives.
class EvidenceUploadSerializer(serializers.Serializer):
    evidences = serializers.FileField(
        required=True,
        write_only=True,
    )