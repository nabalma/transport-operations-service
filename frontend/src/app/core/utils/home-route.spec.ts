import { getHomeRoute } from './home-route';

describe('getHomeRoute', () => {
  // Rediriger vers la page sans accès si aucun module n'est disponible.
  it('should return no-access when no module is available', () => {
    expect(getHomeRoute([])).toBe('/no-access');
  });

  // Rediriger directement vers le seul module accessible.
  it('should return the module route when only one module is available', () => {
    expect(getHomeRoute(['fleet'])).toBe('/fleet');
  });

  // Rediriger vers l’espace de travail lorsque plusieurs modules sont accessibles.
  it('should return the modules page when multiple modules are available', () => {
    expect(getHomeRoute(['fleet', 'finance'])).toBe('/workspace');
  });
});
