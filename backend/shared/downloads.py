from django.http import FileResponse, Http404




# Prépare le téléchargement d'un fichier préalablement autorisé.
def download_file(*, file, original_filename=None):

    # Vérifier qu'un fichier est associé à l'objet.
    if not file:
        raise Http404("Aucun fichier associé à cette ressource.")

     # Ouvrir le fichier en lecture binaire.
    try:
        file.open("rb")
    except FileNotFoundError:
        raise Http404("Le fichier est introuvable.")
    # Transmettre le fichier avec son nom original.
    return FileResponse(
        file,
        as_attachment=True,
        filename=original_filename,
    )