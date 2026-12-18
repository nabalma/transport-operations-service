# Image de base Python
FROM python:3.13-slim

# Configuration de Python
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# Dossier de travail
WORKDIR /app

# Installation des dépendances
COPY requirements.txt .
RUN python -m pip install --no-cache-dir -r requirements.txt

# Copie du code de l'application
COPY . .

# Création d'un utilisateur sans privilèges
RUN useradd --create-home appuser \
    && mkdir -p /app/media \
    && chown appuser:appuser /app/media

USER appuser

# Port utilisé par Django
EXPOSE 8000

# Démarrage de Django pour les tests
CMD ["python", "manage.py", "runserver", "0.0.0.0:8000", "--noreload"]