from rest_framework import serializers
from apps.fleet.models import Evidence
from rest_framework.reverse import reverse



# -- EvidenceSummary
class EvidenceSummarySerializer(serializers.ModelSerializer):
    file = serializers.SerializerMethodField()
    # Générer l'URL protégée de téléchargement de la preuve.
    def get_file(self, obj) -> str | None:
        download_route = self.context.get("download_route")

        if not download_route or not obj.file:
            return None

        return reverse(
            download_route,
            kwargs={
                "pk": obj.owner_id,
                "evidence_id": obj.pk,
            },
            request=self.context.get("request"),
        )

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