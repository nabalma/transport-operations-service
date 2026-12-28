

from django.core.exceptions import ValidationError as DjangoValidationError
from django.urls.converters import UUIDConverter
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.generics import get_object_or_404
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet, ReadOnlyModelViewSet

from apps.fleet.constants import EvidenceOwnerType
from apps.fleet.models import DefectReleaseRequest
from apps.fleet.permissions import (
    DefectGenerateWorkOrderPermission,
    DefectPermission,
    DefectReleaseRequestPermission,
    SubmitDefectReleaseRequestPermission,
    ValidateDefectReleaseRequestPermission,
)
from apps.fleet.selectors import (
    list_active_evidences,
    list_defects_with_source_and_resolution,
)
from apps.fleet.serializers import (
    DefectReleaseRequestSerializer,
    DefectReleaseRequestSubmitSerializer,
    DefectReleaseValidationInputSerializer,
    DefectReleaseValidationSerializer,
    DefectSerializer,
)
from apps.fleet.serializers.defects import DefectCreateSerializer
from apps.fleet.serializers.evidences import EvidenceUploadSerializer
from apps.fleet.serializers.maintenances import (
    DefectGenerateWorkOrderInputSerializer,
    MaintenanceWorkOrderSerializer,
)
from apps.fleet.services import (
    submit_defect_release_request,
    validate_defect_release_request,
)
from apps.fleet.services.evidences import create_evidences
from apps.fleet.services.maintenance_work_orders import generate_corrective_work_order
from shared.downloads import download_file

from .mixins import AuditUserMixin, EvidenceMixin, SoftDeleteMixin


class DefectViewSet(AuditUserMixin,SoftDeleteMixin,EvidenceMixin,ModelViewSet,):
    queryset = list_defects_with_source_and_resolution()
    serializer_class = DefectSerializer
    permission_classes = [DefectPermission]

    # Utiliser un serializer spécifique pour la création du défaut.
    def get_serializer_class(self):
        if self.action == "create":
            return DefectCreateSerializer

        return super().get_serializer_class()

    # Transmettre au serializer la route de téléchargement des preuves.
    def get_serializer_context(self):
        context = super().get_serializer_context()
        context["download_route"] = "defect-download-evidence"
        return context
    # submit_release_request
    # Soumet une demande de levée pour le défaut sélectionné.
    @action(
        detail=True,
        methods=["post"],
        url_path="submit-release-request",
        serializer_class=DefectReleaseRequestSubmitSerializer,
        permission_classes=[SubmitDefectReleaseRequestPermission]
    )
    def submit_release_request(self, request, pk=None):
        """
        Valide les données reçues et soumet le défaut pour validation.
        """
        defect = self.get_object()

        input_serializer = self.get_serializer(
            data=request.data,
        )
        input_serializer.is_valid(raise_exception=True)

        release_request = submit_defect_release_request(
            defect=defect,
            correction_summary=input_serializer.validated_data[
                "correction_summary"
            ],
            submitted_by=request.user,
        )

        output_serializer = DefectReleaseRequestSerializer(
            release_request,
        )

        return Response(
            output_serializer.data,
            status=status.HTTP_201_CREATED,
        )

    @action(
    detail=True,
    methods=["post"],
    url_path="generate-work-order",
    serializer_class=DefectGenerateWorkOrderInputSerializer,
    permission_classes=[DefectGenerateWorkOrderPermission]
    )
    def generate_work_order(
    self,
    request,
    pk=None,
    ):
        """
        Génère un ordre de travail correctif depuis un défaut.
        """

        serializer = self.get_serializer(
            data=request.data,
        )
        serializer.is_valid(
            raise_exception=True,
        )

        work_order = generate_corrective_work_order(
            defect=self.get_object(),
            title=serializer.validated_data["title"],
            description=serializer.validated_data.get(
                "description",
                "",
            ),
            planned_start_at=serializer.validated_data.get(
                "planned_start_at",
            ),
            planned_end_at=serializer.validated_data.get(
                "planned_end_at",
            ),
            user=request.user,
        )

        output_serializer = MaintenanceWorkOrderSerializer(
            work_order,
        )

        return Response(
            output_serializer.data,
            status=status.HTTP_201_CREATED,
        )

    def create(self, request, *args, **kwargs):
        self.evidence_warning = None
        response = super().create(request, *args, **kwargs)

        # Ajouter un avertissement si les preuves n'ont pas été enregistrées.
        if self.evidence_warning:
            response.data["warning"] = self.evidence_warning
        return response

    def perform_create(self, serializer):
        # Récupérer les fichiers justificatifs du formulaire.
        evidences = self._get_evidences_from_request()

        # Enregistrer le défaut avec les informations d'audit.
        super().perform_create(serializer)

        # Récupérer le défaut qui vient d'être créé.
        defect = serializer.instance

        # Enregistrer les preuves rattachées au défaut.
        try:
            create_evidences(
                owner=defect,
                evidences=evidences,
                created_by=self.request.user,
            )
        except DjangoValidationError:
            self.evidence_warning = (
                "Défaut enregistré, mais les preuves ont été refusées."
            )

        except OSError:
            self.evidence_warning = (
                "Défaut enregistré, mais une erreur de stockage "
                "a empêché l'enregistrement des preuves."
            )

    # Ajouter des preuves à un défaut existant.
    @action(detail=True, methods=["post"], url_path="add-evidences",serializer_class=EvidenceUploadSerializer,)
    def add_evidences(self, request, pk=None):
        # Récupérer le défaut concerné.
        defect = self.get_object()

        # Récupérer les fichiers justificatifs.
        evidences = self._get_evidences_from_request()

        # Vérifier qu'au moins un fichier a été fourni.
        if not evidences:
            return Response(
                {"detail": "Veuillez joindre au moins un fichier."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Enregistrer les preuves rattachées au défaut.
        try:
            create_evidences(
                owner=defect,
                evidences=evidences,
                created_by=request.user,
            )
        except DjangoValidationError as exc:
            return Response(
                {"detail": exc.messages},
                status=status.HTTP_400_BAD_REQUEST, )
        except OSError:
            return Response(
                {"detail": "Erreur lors de l'enregistrement des fichiers."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        # Retourner le défaut avec ses preuves actualisées.
        serializer = DefectSerializer(
            defect,
            context=self.get_serializer_context(),
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )

    # Télécharger une preuve rattachée à un défaut.
    @action(
        detail=True,
        methods=["get"],
        url_path=rf"evidences/(?P<evidence_id>{UUIDConverter.regex})/download",
    )
    def download_evidence(self, request, pk=None, evidence_id=None):
        defect = self.get_object()
        # Récupérer les preuves actives du défaut.
        evidences = list_active_evidences(
            owner_type=EvidenceOwnerType.DEFECT,
            owner_id=defect.pk,
        )

        # Vérifier que la preuve demandée appartient à ce défaut.
        evidence = get_object_or_404(evidences, pk=evidence_id)
        # Transmettre le fichier avec son nom original.
        return download_file(
            file=evidence.file,
            original_filename=evidence.original_filename,
        )






# Voir la raison du ReadoOnlyModelViewset 
# DefectReleaseRequestViewSet
# Expose les demandes de levée en lecture seule.
class DefectReleaseRequestViewSet(ReadOnlyModelViewSet):
    """
    Permet de consulter la liste et le détail des demandes de levée.
    """

    serializer_class = DefectReleaseRequestSerializer
    queryset = (
        DefectReleaseRequest.objects
        .filter(is_deleted=False)
        .select_related(
            "defect",
            "submitted_by",
        )
        .order_by("-submitted_at")
    )
    permission_classes = [DefectReleaseRequestPermission]

        # validate
    # Enregistre la décision finale sur une demande de levée.
    @action(
        detail=True,
        methods=["post"],
        url_path="validate",
        serializer_class=DefectReleaseValidationInputSerializer,
        permission_classes=[ValidateDefectReleaseRequestPermission]
    )
    def validate(self, request, pk=None):
        """
        Valide la demande de levée sélectionnée.
        """
        release_request = self.get_object()

        input_serializer = self.get_serializer(
            data=request.data,
        )
        input_serializer.is_valid(raise_exception=True)

        validation = validate_defect_release_request(
            release_request=release_request,
            decision=input_serializer.validated_data["decision"],
            comment=input_serializer.validated_data.get("comment"),
            validated_by=request.user,
        )

        output_serializer = DefectReleaseValidationSerializer(
            validation,
        )

        return Response(
            output_serializer.data,
            status=status.HTTP_201_CREATED,
        )

  