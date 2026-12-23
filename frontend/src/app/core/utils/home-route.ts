import type { CurrentUser } from '@app/api/orval/models';

// Déterminer la page d'accueil selon les modules accessibles.
export function getHomeRoute(modules: CurrentUser['modules']): string {
  if (modules.length === 0) {
    return '/no-access';
  }

  if (modules.length === 1) {
    return `/${modules[0]}`;
  }

  return '/workspace';
}
