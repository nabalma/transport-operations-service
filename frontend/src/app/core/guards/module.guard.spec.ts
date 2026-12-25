import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';

import { AuthService } from '@app/core/auth/auth.service';
import type { CurrentUser, ModulesEnum } from '@app/api/orval/models';
import { createFakeUser } from '@app/testing/fixtures/user.fixture';
import { moduleGuard } from './module.guard';

describe('moduleGuard', () => {
  // Représenter l'utilisateur actuellement connecté.
  let currentUser: CurrentUser | null;

  // Simuler le service d'authentification.
  const fakeAuthService = {
    user: () => currentUser,
  };

  // Simuler un utilisateur connecté sans module par défaut.
  const fakeUser = createFakeUser({
    modules: [],
  });
  // Exécuter le Guard pour le module demandé.
  function executeGuard(moduleName: ModulesEnum) {
    const guard = moduleGuard(moduleName);

    return TestBed.runInInjectionContext(() =>
      guard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
  }

  beforeEach(() => {
    currentUser = null;

    TestBed.configureTestingModule({
      providers: [{ provide: AuthService, useValue: fakeAuthService }],
    });
  });

  // Rediriger vers la connexion si l'utilisateur est déconnecté.
  it('should redirect to login when the user is not authenticated', () => {
    const router = TestBed.inject(Router);

    const result = executeGuard('fleet');

    expect(result).toEqual(router.createUrlTree(['/login']));
  });

  // Autoriser l'accès lorsque l'utilisateur possède le module demandé.
  it('should allow access when the user has the requested module', () => {
    currentUser = { ...fakeUser, modules: ['fleet'] };

    const result = executeGuard('fleet');

    expect(result).toBe(true);
  });

  // Rediriger vers la page sans accès si aucun module n'est disponible.
  it('should redirect to no-access when the user has no modules', () => {
    const router = TestBed.inject(Router);
    currentUser = fakeUser;

    const result = executeGuard('fleet');

    expect(result).toEqual(router.createUrlTree(['/no-access']));
  });

  // Rediriger vers le seul autre module accessible.
  it('should redirect to the only accessible module', () => {
    const router = TestBed.inject(Router);
    currentUser = { ...fakeUser, modules: ['trips'] };

    const result = executeGuard('fleet');

    expect(result).toEqual(router.createUrlTree(['/trips']));
  });

  // Autoriser l'accès lorsque le module demandé fait partie des modules accessibles.
  it('should allow access when the user has multiple modules including the requested one', () => {
    currentUser = createFakeUser({
      modules: ['fleet', 'trips'],
    });

    const result = executeGuard('fleet');

    expect(result).toBe(true);
  });
});
