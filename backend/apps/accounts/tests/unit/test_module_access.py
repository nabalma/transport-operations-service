from apps.accounts.constants import Module
from apps.accounts.services import MODULE_ACCESS_CHECKS


# Vérifier que chaque module possède une fonction de vérification d'accès.
def test_all_modules_have_access_checks():
    # Arrange
    declared_modules = set(Module)
    configured_modules = set(MODULE_ACCESS_CHECKS)

    # Assert
    assert declared_modules == configured_modules