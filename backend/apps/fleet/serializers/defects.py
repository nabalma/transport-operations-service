
from rest_framework import serializers
from apps.fleet.models import Defect,DefectReleaseValidation,DefectReleaseRequest
from apps.fleet.constants import EvidenceOwnerType
from apps.fleet.selectors import list_active_evidences
from apps.fleet.serializers.evidences import EvidenceSummarySerializer

# -- DefectSummary
class DefectSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = Defect
        fields = (
            "id",
            "creation_source",
            "description",
            "status",
            "detected_at",
        )



# -- DefectReleaseValidationSummary
class DefectReleaseValidationSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = DefectReleaseValidation
        fields = [
            "id",
            "decision",
            "validated_by",
        ]


# -- Defect
class DefectSerializer(serializers.ModelSerializer):
    evidences = serializers.SerializerMethodField()
    release_validations = DefectReleaseValidationSummarySerializer(
        many=True,
        read_only=True,
    )

    # Récupérer les preuves actives rattachées au défaut.
    def get_evidences(self, obj):
        evidences = list_active_evidences(
            owner_type=EvidenceOwnerType.DEFECT,
            owner_id=obj.pk,
        )

        return EvidenceSummarySerializer(
            evidences,
            many=True,
            context={
            **self.context,
            "download_route": "defect-download-evidence",
            },
        ).data

    class Meta:
        model = Defect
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


# Formulaire de création d'un défaut avec preuve facultative.
class DefectCreateSerializer(DefectSerializer):

    evidences = serializers.FileField(
        required=False,
        write_only=True,
    )

    def create(self, validated_data):
        # Les preuves sont enregistrées séparément par le service Evidence.
        validated_data.pop("evidences", None)
        return super().create(validated_data)

        # Retourner le défaut créé avec ses preuves.
    def to_representation(self, instance):
        return DefectSerializer(
            instance,
            context=self.context,
        ).data



# -- DefectReleaseValidation
class DefectReleaseValidationSerializer(serializers.ModelSerializer):
    class Meta:
        model = DefectReleaseValidation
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

# DefectReleaseRequestSubmitSerializer
# Valide les données nécessaires à la soumission d’une demande de levée.
class DefectReleaseRequestSubmitSerializer(serializers.Serializer):
    """
    Représente les données fournies par le client lors d’une soumission.
    """

    correction_summary = serializers.CharField(
        allow_blank=False,
        trim_whitespace=True,
    )


# DefectReleaseRequestSerializer
# Sérialise une demande de levée de défaut.
class DefectReleaseRequestSerializer(serializers.ModelSerializer):
    """
    Représente une demande de levée de défaut dans les réponses API.
    """

    class Meta:
        model = DefectReleaseRequest
        fields = (
            "id",
            "defect",
            "correction_summary",
            "submitted_by",
            "submitted_at",
            "status",
        )
        read_only_fields = fields



from apps.fleet.constants import ValidationDecision


# DefectReleaseValidationInputSerializer
# Valide les données nécessaires à la décision finale.
class DefectReleaseValidationInputSerializer(serializers.Serializer):
    """
    Représente les données reçues pour valider une demande de levée.
    """

    decision = serializers.ChoiceField(
        choices=ValidationDecision.choices,
    )
    comment = serializers.CharField(
        required=False,
        allow_blank=True,
        allow_null=True,
        trim_whitespace=True,
    )

