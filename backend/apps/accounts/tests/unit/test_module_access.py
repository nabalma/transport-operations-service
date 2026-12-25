from apps.accounts.constants import MODULE_MENU_CATALOGS, Module
from apps.accounts.services import MODULE_MENU_RESOLVERS


# Vérifier que chaque module possède une fonction de récupération des menus.
def test_all_modules_have_menu_resolvers():
    # Arrange
    declared_modules = set(Module)
    configured_modules = set(MODULE_MENU_RESOLVERS)

    # Assert
    assert declared_modules == configured_modules

# Vérifier que chaque module possède un catalogue de menus.
def test_all_modules_have_menu_catalogs():
    # Arrange
    declared_modules = set(Module)
    configured_modules = set(MODULE_MENU_CATALOGS)

    # Assert
    assert declared_modules == configured_modules