from django.contrib.auth import get_user_model
from rest_framework import serializers

from .services import get_accessible_modules

User = get_user_model()

# Informations de l'utilisateur actuellement connecté.
class CurrentUserSerializer(serializers.ModelSerializer):

    groups = serializers.SlugRelatedField(
        many=True,
        read_only=True,
        slug_field="name",
    )
    modules = serializers.SerializerMethodField()
    # Récupérer les modules accessibles à l'utilisateur connecté.
    def get_modules(self, obj) -> list[str]:
        return get_accessible_modules(obj)
    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "first_name",
            "last_name",
            "groups",
            "modules",
        ]
        read_only_fields = fields


# Vérifier les données envoyées lors de la connexion.
class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)