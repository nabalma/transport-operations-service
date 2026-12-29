import json
from pathlib import Path

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError
from django.utils import timezone

from apps.accounts.services import (
    get_accessible_modules,
    get_accessible_permissions,
)

User = get_user_model()


# Utilisation pour tous les utilisateurs :
# python manage.py export_user_permissions --file user-permissions.json

# Utilisation pour un seul utilisateur :
# python manage.py export_user_permissions --username manager --file user-permissions-manager.json


class Command(BaseCommand):
    help = "Exporter les permissions accessibles par les utilisateurs."

    def add_arguments(self, parser):
        parser.add_argument(
            "--file",
            required=True,
            help="Chemin du fichier JSON à générer.",
        )
        parser.add_argument(
            "--username",
            required=False,
            help="Exporter les permissions d'un seul utilisateur.",
        )

    def handle(self, *args, **options):
        output_file = Path(options["file"])
        username = options.get("username")

        users = User.objects.all()

        if username:
            users = users.filter(username=username)

        report = {
            "generated_at": timezone.now().isoformat(),
            "users": [],
        }

        for user in users:
            accessible_permissions = get_accessible_permissions(user)
            permissions_by_module = {}

            for module, routes in accessible_permissions.items():
                module_name = getattr(module, "value", module)
                resources = {}

                for route_data in routes.values():
                    resource = route_data["resource"]
                    resources.setdefault(resource, set()).update(
                        route_data["actions"]
                    )

                permissions_by_module[module_name] = {
                    resource: sorted(actions)
                    for resource, actions in resources.items()
                }

            report["users"].append(
                {
                    "id": user.id,
                    "username": user.username,
                    "groups": list(
                        user.groups.values_list("name", flat=True)
                    ),
                   "modules": [
                       getattr(module, "value", module)
                       for module in get_accessible_modules(user)
                       ],
                    "permissions": permissions_by_module,
                }
            )

        try:
            output_file.write_text(
                json.dumps(report, indent=2),
                encoding="utf-8",
            )
        except OSError as error:
            raise CommandError(
                f"Impossible d'écrire le fichier : {error}"
            ) from error

        self.stdout.write(
            self.style.SUCCESS(
                f"Permissions utilisateurs exportées dans {output_file}"
            )
        )