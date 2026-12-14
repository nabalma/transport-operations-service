
import uuid
from django.db import models

from apps.fleet.upload_paths import evidence_upload_path


from .base import TimeStampedSoftDeletableModel
from apps.fleet.constants import EvidenceOwnerType

# -------------------------------------------------------------------
# 23-Evidence
# Preuve transverse.
# Peut être liée à une inspection, un défaut, une correction,
# une maintenance, une remise en service ou une évaluation.
# -------------------------------------------------------------------
class Evidence(TimeStampedSoftDeletableModel):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    # Type d’objet auquel la preuve est rattachée.
    owner_type = models.CharField(max_length=50, choices=EvidenceOwnerType.choices)

    # Identifiant de l’objet propriétaire.
    owner_id = models.UUIDField()

    # title(Type de preuve).
    title = models.CharField(max_length=150)

  # Fichier justificatif obligatoire.
    file = models.FileField(upload_to=evidence_upload_path,max_length=500,)

    # Description de la preuve.
    description = models.TextField(blank=True, null=True)

    # Nom original du fichier téléversé, conservé pour l'affichage et le téléchargement.
    original_filename = models.CharField(max_length=255)

    def __str__(self):
        return f"{self.owner_type} - {self.title}"
    
