import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';

import { AuthService } from '@app/core/auth/auth.service';
import type { CurrentUser } from '@app/api/orval/models';
import { guestGuard } from './guest.guard';

describe('guestGuard', () => {
  // Représenter l'utilisateur actuellement connecté.
  let currentUser: CurrentUser | null;

  // Simuler le service d'authentification.
  const fakeAuthService = {
    user: () => currentUser,
  };

  // Simuler un utilisateur connecté sans module par défaut.
  const fakeUser: CurrentUser = {
    id: 3,
    username: 'fleet_manager',
    first_name: '',
    last_name: '',
    groups: ['Fleet Manager'],
    modules: [],
  };

  // Exécuter le Guard dans l'environnement de test Angular.
  function executeGuard() {
    return TestBed.runInInjectionContext(() =>
      guestGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
  }

  beforeEach(() => {
    currentUser = null;

    TestBed.configureTestingModule({
      providers: [{ provide: AuthService, useValue: fakeAuthService }],
    });
  });

  // Autoriser l'accès à la page de connexion si l'utilisateur est déconnecté.
  it('should allow access when the user is not authenticated', () => {
    const result = executeGuard();

    expect(result).toBe(true);
  });

  // Rediriger vers la page sans accès si aucun module n'est disponible.
  it('should redirect to no-access when the user has no modules', () => {
    const router = TestBed.inject(Router);
    currentUser = fakeUser;

    const result = executeGuard();

    expect(result).toEqual(router.createUrlTree(['/no-access']));
  });

  // Rediriger directement vers le seul module accessible.
  it('should redirect to the only accessible module', () => {
    const router = TestBed.inject(Router);
    currentUser = { ...fakeUser, modules: ['fleet'] };

    const result = executeGuard();

    expect(result).toEqual(router.createUrlTree(['/fleet']));
  });

  // Rediriger vers l’espace de travail lorsque plusieurs modules sont accessibles.
  it('should redirect to workspace when multiple modules are available', () => {
    const router = TestBed.inject(Router);
    currentUser = { ...fakeUser, modules: ['fleet', 'trips'] };

    const result = executeGuard();

    expect(result).toEqual(router.createUrlTree(['/workspace']));
  });
});
