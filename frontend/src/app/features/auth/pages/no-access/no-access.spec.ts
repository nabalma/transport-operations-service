import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { firstValueFrom, Observable, of, Subject, throwError } from 'rxjs';
import { vi } from 'vitest';

import { NoAccess } from './no-access';
import { AuthService } from '@app/core/auth/auth.service';
import { HTTP_ERRORS } from '@app/core/constants/http-errors';

import type { CurrentUser } from '@app/api/orval/models';

import { createFakeUser } from '@app/testing/fixtures/user.fixture';

describe('NoAccess', () => {
  let component: NoAccess;
  let fixture: ComponentFixture<NoAccess>;
  let element: HTMLElement;
  let refreshButton: HTMLButtonElement;

  // Simuler un utilisateur connecté sans module accessible.
  const fakeUser = createFakeUser({
    username: 'admin1234',
    first_name: '',
    last_name: '',
    groups: [],
    modules: [],
  });

  // Définir la réponse simulée du backend.
  let refreshResponse: Observable<CurrentUser | null>;

  // Simuler le service d'authentification.
  const fakeAuthService = {
    refreshCurrentUser: vi.fn(() => refreshResponse),
  };

  // Simuler les redirections entre les pages.
  const fakeRouter = {
    navigate: vi.fn().mockResolvedValue(true),
    navigateByUrl: vi.fn().mockResolvedValue(true),
  };

  // Simuler un clic sur le bouton d'actualisation.
  function clickRefresh(): void {
    refreshButton.click();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    // Réinitialiser les simulations avant chaque test.
    refreshResponse = of(fakeUser);

    fakeAuthService.refreshCurrentUser.mockClear();
    fakeRouter.navigate.mockClear();
    fakeRouter.navigateByUrl.mockClear();

    await TestBed.configureTestingModule({
      imports: [NoAccess],
      providers: [
        provideTranslateService(),
        { provide: AuthService, useValue: fakeAuthService },
        { provide: Router, useValue: fakeRouter },
      ],
    }).compileComponents();

    // Fournir les traductions nécessaires aux tests.
    const translate = TestBed.inject(TranslateService);

    translate.setTranslation('fr', {
      noAccess: {
        title: 'Aucun module accessible',
        description: 'Aucun module associé à votre compte.',
        help: 'Contactez votre administrateur.',
        refresh: 'Actualiser mes accès',
        refreshing: 'Actualisation en cours…',
        accessChecked: 'Vos accès ont été vérifiés.',
      },
      common: {
        errors: {
          unexpected: 'Une erreur inattendue est survenue.',
          network: 'Erreur réseau.',
          server: 'Serveur indisponible.',
        },
      },
    });

    await firstValueFrom(translate.use('fr'));

    // Créer le composant et récupérer son HTML.
    fixture = TestBed.createComponent(NoAccess);
    component = fixture.componentInstance;
    element = fixture.nativeElement;

    fixture.detectChanges();
    await fixture.whenStable();

    refreshButton = element.querySelector<HTMLButtonElement>('app-button button')!;
  });

  // 1. Vérifier la création du composant.
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // 2. Vérifier l'affichage du titre et des messages explicatifs.
  it('should display the title and explanatory messages', () => {
    const title = element.querySelector('h1');

    expect(title?.textContent?.trim()).toBe('Aucun module accessible');

    expect(element.textContent).toContain('Aucun module associé à votre compte.');

    expect(element.textContent).toContain('Contactez votre administrateur.');
  });

  // 3. Vérifier l'état initial du bouton d'actualisation.
  it('should display an enabled refresh button by default', () => {
    expect(refreshButton).not.toBeNull();
    expect(refreshButton.disabled).toBe(false);
    expect(refreshButton.textContent).toContain('Actualiser mes accès');

    expect(element.querySelector('app-spinner')).toBeNull();
    expect(element.querySelector('app-alert')).toBeNull();
  });

  // 4. Vérifier l'appel du service lors du clic.
  it('should request updated access when clicking refresh', () => {
    clickRefresh();

    expect(fakeAuthService.refreshCurrentUser).toHaveBeenCalledTimes(1);
  });

  // 5. Désactiver le bouton et afficher le spinner pendant l'attente.
  it('should display the spinner and disable the button while refreshing', () => {
    // Arrange
    const pendingRefresh = new Subject<CurrentUser | null>();
    refreshResponse = pendingRefresh;

    // Act
    clickRefresh();

    // Assert
    expect(refreshButton.disabled).toBe(true);
    expect(element.querySelector('app-spinner')).not.toBeNull();

    expect(refreshButton.textContent).toContain('Actualisation en cours…');

    // Simuler la réponse du backend.
    pendingRefresh.next(fakeUser);
    pendingRefresh.complete();

    fixture.detectChanges();

    expect(refreshButton.disabled).toBe(false);
    expect(element.querySelector('app-spinner')).toBeNull();

    expect(refreshButton.textContent).toContain('Actualiser mes accès');
  });

  // 6. Rediriger vers la connexion si la session a expiré.
  it('should redirect to login when the session has expired', () => {
    // Arrange
    refreshResponse = of(null);

    // Act
    clickRefresh();

    // Assert
    expect(fakeRouter.navigate).toHaveBeenCalledWith(['/login']);
    expect(fakeRouter.navigateByUrl).not.toHaveBeenCalled();
  });

  // 7. Informer l'utilisateur si aucun module ne lui est attribué.
  it('should display an information alert when no module is available', () => {
    // Arrange
    refreshResponse = of(fakeUser);

    // Act
    clickRefresh();

    // Assert
    const alert = element.querySelector('.alert-info');

    expect(alert).not.toBeNull();
    expect(alert?.textContent).toContain('Vos accès ont été vérifiés.');

    expect(element.querySelector('.alert-error')).toBeNull();
    expect(fakeRouter.navigate).not.toHaveBeenCalled();
    expect(fakeRouter.navigateByUrl).not.toHaveBeenCalled();
  });

  // 8. Rediriger directement vers l'unique module accessible.
  it('should redirect to the only accessible module', () => {
    // Arrange
    refreshResponse = of({
      ...fakeUser,
      groups: ['Fleet Manager'],
      modules: ['fleet'],
    });

    // Act
    clickRefresh();

    // Assert
    expect(fakeRouter.navigateByUrl).toHaveBeenCalledWith('/fleet');
    expect(element.querySelector('app-alert')).toBeNull();
  });

  // 9. Rediriger vers l’espace de travail des modules si plusieurs sont accessibles.
  it('should redirect to workspace when multiple modules are available', () => {
    // Arrange
    refreshResponse = of({
      ...fakeUser,
      modules: ['fleet', 'trips'],
    });

    // Act
    clickRefresh();

    // Assert
    expect(fakeRouter.navigateByUrl).toHaveBeenCalledWith('/workspace');
    expect(element.querySelector('app-alert')).toBeNull();
  });

  // 10. Afficher une erreur locale en cas d'erreur inattendue.
  it('should display a local alert when refreshing fails', () => {
    // Arrange
    refreshResponse = throwError(() => new Error('Unexpected error'));

    // Act
    clickRefresh();

    // Assert
    const alert = element.querySelector('.alert-error');

    expect(alert).not.toBeNull();

    expect(alert?.textContent).toContain('Une erreur inattendue est survenue.');

    expect(element.querySelector('.alert-info')).toBeNull();
    expect(refreshButton.disabled).toBe(false);
    expect(element.querySelector('app-spinner')).toBeNull();

    expect(fakeRouter.navigate).not.toHaveBeenCalled();
    expect(fakeRouter.navigateByUrl).not.toHaveBeenCalled();
  });

  // 11. Éviter de répéter les erreurs gérées par le bandeau global.
  it('should not display a local alert for global errors', () => {
    for (const code of [HTTP_ERRORS.NETWORK_ERROR, HTTP_ERRORS.SERVER_ERROR]) {
      // Arrange
      refreshResponse = throwError(() => ({ code }));

      // Act
      clickRefresh();

      // Assert
      expect(element.querySelector('app-alert')).toBeNull();
      expect(refreshButton.disabled).toBe(false);
      expect(element.querySelector('app-spinner')).toBeNull();

      expect(fakeRouter.navigate).not.toHaveBeenCalled();
      expect(fakeRouter.navigateByUrl).not.toHaveBeenCalled();
    }
  });

  // 12. Effacer les anciens messages lors d'une nouvelle tentative.
  it('should clear previous alerts when refreshing again', () => {
    // Simuler une première réponse sans module.
    refreshResponse = of(fakeUser);

    clickRefresh();

    expect(element.querySelector('.alert-info')).not.toBeNull();

    // Simuler une nouvelle tentative qui échoue.
    refreshResponse = throwError(() => new Error('Unexpected error'));

    clickRefresh();

    expect(element.querySelector('.alert-info')).toBeNull();
    expect(element.querySelector('.alert-error')).not.toBeNull();

    // Simuler une troisième tentative encore en attente.
    const pendingRefresh = new Subject<CurrentUser | null>();
    refreshResponse = pendingRefresh;

    clickRefresh();

    expect(element.querySelector('app-alert')).toBeNull();
    expect(element.querySelector('app-spinner')).not.toBeNull();

    pendingRefresh.complete();
  });
});
