import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { NavigationService } from './navigation.service';
import { AuthService } from '@app/core/auth/auth.service';
import { createAuthServiceMock } from '@app/testing/mocks/auth-service.mock';
import { createFakeUser } from '@app/testing/fixtures/user.fixture';

// Créer une page temporaire pour tester la navigation.
@Component({
  template: '',
})
class TestPageComponent {}

describe('NavigationService', () => {
  let service: NavigationService;
  let router: Router;
  let authServiceMock: ReturnType<typeof createAuthServiceMock>;

  // Simuler un utilisateur ayant uniquement accès à la flotte.
  const fakeUser = createFakeUser();

  beforeEach(() => {
    authServiceMock = createAuthServiceMock(fakeUser);
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: authServiceMock },
        provideRouter([
          { path: '', component: TestPageComponent },
          { path: 'workspace', component: TestPageComponent },
          { path: 'fleet', component: TestPageComponent },
          { path: 'fleet/vehicles', component: TestPageComponent },
          { path: 'trips', component: TestPageComponent },
          { path: 'home', redirectTo: 'workspace', pathMatch: 'full' },
        ]),
      ],
    });

    router = TestBed.inject(Router);
    service = TestBed.inject(NavigationService);
  });

  // 1. Vérifier la création du service.
  it('should create the navigation service', () => {
    expect(service).toBeTruthy();
  });

  // 2. Vérifier la récupération de l'URL actuelle.
  it('should return the current URL', async () => {
    // Act
    await router.navigateByUrl('/fleet');

    // Assert
    expect(service.currentUrl()).toBe('/fleet');
  });

  // 3. Vérifier la mise à jour de l'URL après une navigation.
  it('should update the current URL after navigation', async () => {
    // Arrange
    await router.navigateByUrl('/fleet');
    expect(service.currentUrl()).toBe('/fleet');

    // Act
    await router.navigateByUrl('/trips');

    // Assert
    expect(service.currentUrl()).toBe('/trips');
  });

  // 4. Vérifier l'extraction d'un seul segment.
  it('should extract a single URL segment', async () => {
    // Act
    await router.navigateByUrl('/fleet');

    // Assert
    expect(service.segments()).toEqual(['fleet']);
  });

  // 5. Vérifier l'extraction de plusieurs segments.
  it('should extract multiple URL segments', async () => {
    // Act
    await router.navigateByUrl('/fleet/vehicles');

    // Assert
    expect(service.segments()).toEqual(['fleet', 'vehicles']);
  });

  // 6. Ignorer les paramètres de requête dans les segments.
  it('should exclude query parameters from segments', async () => {
    // Act
    await router.navigateByUrl('/fleet/vehicles?status=active');

    // Assert
    expect(service.segments()).toEqual(['fleet', 'vehicles']);
  });

  // 7. Ignorer les ancres dans les segments.
  it('should exclude URL fragments from segments', async () => {
    // Act
    await router.navigateByUrl('/fleet/vehicles#details');

    // Assert
    expect(service.segments()).toEqual(['fleet', 'vehicles']);
  });

  // 8. Retourner un tableau vide pour la racine.
  it('should return an empty array for the root URL', async () => {
    // Act
    await router.navigateByUrl('/');

    // Assert
    expect(service.segments()).toEqual([]);
  });

  // 9. Récupérer l'URL finale après une redirection.
  it('should return the final URL after a redirect', async () => {
    // Act
    await router.navigateByUrl('/home');

    // Assert
    expect(service.currentUrl()).toBe('/workspace');
    expect(service.segments()).toEqual(['workspace']);
  });

  // 10. Identifier le module actif accessible à l'utilisateur.
  it('should return the active module when the user has access', async () => {
    // Act
    await router.navigateByUrl('/fleet');

    // Assert
    expect(service.activeModule()).toBe('fleet');
  });

  // 11. Conserver le module actif lors de la navigation vers une sous-page.
  it('should return the active module for a nested route', async () => {
    // Act
    await router.navigateByUrl('/fleet/vehicles');

    // Assert
    expect(service.activeModule()).toBe('fleet');
  });

  // 12. Vérifier qu'aucun module n'est actif sur la page Workspace.
  it('should return undefined on the workspace page', async () => {
    // Act
    await router.navigateByUrl('/workspace');

    // Assert
    expect(service.activeModule()).toBeUndefined();
  });

  // 13. Ne pas reconnaître comme actif un module inaccessible à l'utilisateur.
  it('should return undefined when the user has no access to the module', async () => {
    // Act
    await router.navigateByUrl('/trips');

    // Assert
    expect(service.activeModule()).toBeUndefined();
  });
});
