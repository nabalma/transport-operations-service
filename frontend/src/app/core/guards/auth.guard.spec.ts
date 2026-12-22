import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';

import { AuthService } from '@app/core/auth/auth.service';
import type { CurrentUser } from '@app/api/orval/models';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  // Représenter l'utilisateur actuellement connecté.
  let currentUser: CurrentUser | null;

  // Simuler le service d'authentification.
  const fakeAuthService = {
    user: () => currentUser,
  };

  // Exécuter le Guard dans l'environnement de test Angular.
  function executeGuard() {
    return TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
  }

  beforeEach(() => {
    currentUser = null;

    TestBed.configureTestingModule({
      providers: [{ provide: AuthService, useValue: fakeAuthService }],
    });
  });

  // Autoriser la navigation lorsque l'utilisateur est connecté.
  it('should allow access when the user is authenticated', () => {
    // Arrange
    currentUser = {
      id: 3,
      username: 'fleet_manager',
      first_name: '',
      last_name: '',
      groups: ['Fleet Manager'],
      modules: ['fleet'],
    };

    // Act
    const result = executeGuard();

    // Assert
    expect(result).toBe(true);
  });

  // Rediriger vers la connexion lorsque l'utilisateur est déconnecté.
  it('should redirect to login when the user is not authenticated', () => {
    // Arrange
    const router = TestBed.inject(Router);

    // Act
    const result = executeGuard();

    // Assert
    expect(result).toEqual(router.createUrlTree(['/login']));
  });
});
