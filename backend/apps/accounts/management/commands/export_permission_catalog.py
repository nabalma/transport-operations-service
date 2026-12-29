import json
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError

from apps.fleet.services.permissions import (
    get_permission_catalog as get_fleet_permission_catalog,
)

MODULE_CATALOG_RESOLVERS = {
    "fleet": get_fleet_permission_catalog,
}

# Utilisation :
# python manage.py export_permission_catalog --module fleet --file permission-catalog-fleet.json

class Command(BaseCommand):
    help = "Exporter le catalogue des ressources et actions d'un module."

    def add_arguments(self, parser):
        parser.add_argument(
            "--module",
            required=True,
            choices=MODULE_CATALOG_RESOLVERS.keys(),
            help="Module dont le catalogue doit être exporté.",
        )
        parser.add_argument(
            "--file",
            required=True,
            help="Chemin du fichier JSON à générer.",
        )

    def handle(self, *args, **options):
        module_name = options["module"]
        output_file = Path(options["file"])
        catalog = MODULE_CATALOG_RESOLVERS[module_name]()

        report = {
            "module": module_name,
            "resources": {},
        }

        for route, permission_data in catalog.items():
            resource = permission_data["resource"]

            if resource is None:
                continue

            resource_data = report["resources"].setdefault(
                resource,
                {"routes": {}},
            )

            resource_data["routes"][route] = {
                "permission_classes": [
                    permission_class.__name__
                    for permission_class in permission_data[
                        "permission_classes"
                    ]
                ],
                "actions": permission_data["actions"],
                "custom_action_permissions": {
                    action: [
                        permission_class.__name__
                        for permission_class in permission_classes
                    ]
                    for action, permission_classes in permission_data[
                        "custom_action_permissions"
                    ].items()
                },
            }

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
                f"Catalogue {module_name} exporté dans {output_file}"
            )
        )