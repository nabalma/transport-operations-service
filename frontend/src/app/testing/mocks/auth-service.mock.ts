import { computed, signal } from '@angular/core';
import type { CurrentUser } from '@app/api/orval/models';

// Créer une simulation du service d'authentification.
export function createAuthServiceMock(initialUser: CurrentUser | null = null) {
  const user = signal<CurrentUser | null>(initialUser);

  const modules = computed(() => user()?.modules ?? []);

  return {
    user,
    modules,
    hasMultipleModules: computed(() => modules().length > 1),
  };
}
