from django.contrib.auth import get_user_model
from rest_framework import serializers

from .constants import MODULE_MENU_CATALOGS, Module
from .services import (
    get_accessible_menus,
    get_accessible_permissions,
)

User = get_user_model()

# Décrire les menus possibles pour chaque module.
class AccessibleMenusSerializer(serializers.Serializer):

    def get_fields(self):
        fields = {}

        for module, menu_catalog in MODULE_MENU_CATALOGS.items():
            fields[module.value] = serializers.ListField(
                child=serializers.ChoiceField(
                    choices=[menu.value for menu in menu_catalog],
                ),
                required=False,
            )

        return fields


# Décrire les permissions d'une ressource.
class PermissionResourceSerializer(serializers.Serializer):
    resource = serializers.CharField()
    actions = serializers.ListField(
        child=serializers.CharField(),
    )


# Décrire les permissions accessibles par module.
class AccessiblePermissionsSerializer(serializers.Serializer):

    def get_fields(self):
        fields = {}

        for module in Module:
            fields[module.value] = serializers.DictField(
                child=PermissionResourceSerializer(),
                required=False,
            )

        return fields




# Informations de l'utilisateur actuellement connecté.
class CurrentUserSerializer(serializers.ModelSerializer):

    groups = serializers.SlugRelatedField(
        many=True,
        read_only=True,
        slug_field="name",
    )

    modules = serializers.ListField(
        child=serializers.ChoiceField(
            choices=[module.value for module in Module],
        ),
        read_only=True,
    )

    menus = AccessibleMenusSerializer(read_only=True)
    
    permissions = AccessiblePermissionsSerializer(read_only=True)

    def to_representation(self, instance):
        data = super().to_representation(instance)
        menus = get_accessible_menus(instance)
        permissions = get_accessible_permissions(instance)

        data["modules"] = list(menus)
        data["menus"] = menus
        data["permissions"] = permissions

        return data

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "first_name",
            "last_name",
            "groups",
            "modules",
            "menus",
            "permissions",
        ]
        read_only_fields = fields


# Vérifier les données envoyées lors de la connexion.
class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)