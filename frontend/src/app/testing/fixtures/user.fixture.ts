import type { CurrentUser } from '@app/api/orval/models';

// Créer un utilisateur fictif personnalisable pour les tests.
export function createFakeUser(overrides: Partial<CurrentUser> = {}): CurrentUser {
  return {
    id: 1,
    username: 'fleet_manager',
    first_name: 'Robert',
    last_name: 'Desmarais',
    groups: ['Fleet Manager'],
    modules: ['fleet'],
    menus: {},
    permissions: {},
    ...overrides,
  };
}
