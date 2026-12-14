from django.core.exceptions import ValidationError
from django.db import transaction

from apps.fleet import models
from apps.fleet.constants import EvidenceOwnerType, MAX_ACTIVE_EVIDENCES_PER_OWNER

# Correspondance entre les modèles métier et les types de rattachement des preuves.
EVIDENCE_OWNER_TYPES = {
    models.VehicleDocument: EvidenceOwnerType.VEHICLE_DOCUMENT,
    models.VehicleMembershipRequest: EvidenceOwnerType.VEHICLE_MEMBERSHIP_REQUEST,
    models.Inspection: EvidenceOwnerType.INSPECTION,
    models.InspectionCriterionResult: EvidenceOwnerType.INSPECTION_CRITERION_RESULT,
    models.Defect: EvidenceOwnerType.DEFECT,
    models.DefectReleaseRequest: EvidenceOwnerType.DEFECT_RELEASE_REQUEST,
    models.DefectReleaseValidation: EvidenceOwnerType.DEFECT_RELEASE_VALIDATION,
    models.MaintenanceWorkOrder: EvidenceOwnerType.MAINTENANCE_WORK_ORDER,
    models.MaintenanceWorkOrderItem: EvidenceOwnerType.MAINTENANCE_WORK_ORDER_ITEM,
    models.Downtime: EvidenceOwnerType.DOWNTIME,
    models.DowntimeCause: EvidenceOwnerType.DOWNTIME_CAUSE,
    models.ReturnToService: EvidenceOwnerType.RETURN_TO_SERVICE,
    models.VehicleAvailabilityEvaluation: EvidenceOwnerType.AVAILABILITY_EVALUATION,
}

# Détermine le type de rattachement d'un objet métier.
def _get_evidence_owner_type(owner):
    owner_type = EVIDENCE_OWNER_TYPES.get(type(owner))

    if owner_type is None:
        raise ValidationError(
            "Ce type d'objet ne peut pas recevoir de preuves."
        )

    return owner_type

# Vérifie l'existence de l'objet métier et verrouille son enregistrement.
def _lock_evidence_owner(owner):
    model = type(owner)

    try:
        return model.objects.select_for_update().get(
            pk=owner.pk,
            is_deleted=False,
        )
    except model.DoesNotExist:
        raise ValidationError(
            "L'objet de rattachement est introuvable ou supprimé."
        )



# Compte les preuves actives rattachées à un objet métier.
def _count_active_evidences(owner_type, owner_id):
    return models.Evidence.objects.filter(
        owner_type=owner_type,
        owner_id=owner_id,
        is_deleted=False,
    ).count()


# Vérifie que l'ajout ne dépasse pas la limite de preuves actives.
def _ensure_owner_accepts_evidence(owner_type, owner_id, incoming_count):
    active_count = _count_active_evidences(owner_type, owner_id)

    if active_count + incoming_count > MAX_ACTIVE_EVIDENCES_PER_OWNER:
        raise ValidationError(
            "Le nombre maximal de preuves actives serait dépassé."
        )


# Enregistre les preuves rattachées à un objet métier.
def create_evidences(*, owner, evidences, created_by):
    # Ne rien créer si aucune preuve n'est fournie.
    if not evidences:
        return []

    # Identifier l'objet métier auquel les preuves sont rattachées.
    owner_type = _get_evidence_owner_type(owner)

    # Conserver les fichiers enregistrés pour un éventuel nettoyage.
    saved_files = []

    try:
        with transaction.atomic():
            # Verrouiller l'objet métier avant de contrôler ses preuves.
            owner = _lock_evidence_owner(owner)
            owner_id = owner.pk

            # Contrôle et enregistrement des preuves
            # Vérifier que la limite de preuves actives est respectée.
            _ensure_owner_accepts_evidence(
                owner_type=owner_type,
                owner_id=owner_id,
                incoming_count=len(evidences),
            )

            # Préparer les preuves à enregistrer.
            created_evidences = []

            for evidence in evidences:
                file = evidence.get("file")
                title = evidence.get("title")
                description = evidence.get("description")

                # Vérifier la présence du fichier justificatif.
                if not file:
                    raise ValidationError("Le fichier justificatif est obligatoire.")

                # Vérifier la présence du titre.
                if not title or not title.strip():
                    raise ValidationError("Le titre de la preuve est obligatoire.")

                # Préparer la preuve sans encore l'enregistrer.
                evidence_instance = models.Evidence(
                    owner_type=owner_type,
                    owner_id=owner_id,
                    title=title.strip(),
                    file=file,
                    original_filename=file.name,
                    description=description,
                    created_by=created_by,
                    updated_by=created_by,
                )

                # Valider les contraintes du modèle avant l'enregistrement.
                evidence_instance.full_clean()
                created_evidences.append(evidence_instance)

            # Enregistrer les fichiers et les preuves.
            for evidence_instance in created_evidences:
                file = evidence_instance.file

                # Enregistrer physiquement le fichier.
                file.save(file.name, file.file, save=False)

                # Mémoriser le fichier pour un éventuel nettoyage.
                saved_files.append(file)

                # Enregistrer la preuve en base de données.
                evidence_instance.save()

            # Retourner les preuves enregistrées.
            return created_evidences

    except Exception:
        # Supprimer les fichiers enregistrés en cas d'échec.
        for saved_file in saved_files:
            saved_file.delete(save=False)

        # Propager l'erreur initiale.
        raise