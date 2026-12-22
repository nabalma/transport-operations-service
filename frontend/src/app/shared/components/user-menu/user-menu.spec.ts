import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { firstValueFrom, Observable, of, Subject, throwError } from 'rxjs';
import { vi } from 'vitest';

import { UserMenu } from './user-menu';
import { AuthService } from '@app/core/auth/auth.service';
import { HTTP_ERRORS } from '@app/core/constants/http-errors';

import type { CurrentUser } from '@app/api/orval/models';

describe('UserMenu', () => {
  let component: UserMenu;
  let fixture: ComponentFixture<UserMenu>;
  let element: HTMLElement;
  let menuButton: HTMLButtonElement;

  // Simuler un utilisateur connecté.
  const fakeUser: CurrentUser = {
    id: 3,
    username: 'fleet_manager',
    first_name: 'Robert',
    last_name: 'Desmarais',
    groups: ['Fleet Manager'],
    modules: ['fleet'],
  };

  // Simuler la réponse du backend lors de la déconnexion.
  let logoutResponse: Observable<void>;

  // Simuler le service d'authentification.
  const fakeAuthService = {
    user: signal<CurrentUser | null>(fakeUser),
    logout: vi.fn(() => logoutResponse),
  };

  // Simuler la navigation entre les pages.
  const fakeRouter = {
    navigate: vi.fn().mockResolvedValue(true),
  };

  // Ouvrir le menu utilisateur.
  function openMenu(): void {
    menuButton.click();
    fixture.detectChanges();
  }

  // Récupérer le bouton de déconnexion.
  function getLogoutButton(): HTMLButtonElement {
    return element.querySelector<HTMLButtonElement>('.dropdown-item:last-of-type')!;
  }

  // Cliquer sur le bouton de déconnexion.
  function clickLogout(): void {
    getLogoutButton().click();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    // Réinitialiser les données avant chaque test.
    fakeAuthService.user.set(fakeUser);
    fakeAuthService.logout.mockClear();
    fakeRouter.navigate.mockClear();

    logoutResponse = of(undefined);

    await TestBed.configureTestingModule({
      imports: [UserMenu],
      providers: [
        provideTranslateService(),
        { provide: AuthService, useValue: fakeAuthService },
        { provide: Router, useValue: fakeRouter },
      ],
    }).compileComponents();

    // Fournir les traductions nécessaires aux tests.
    const translate = TestBed.inject(TranslateService);

    translate.setTranslation('fr', {
      userMenu: {
        profile: 'Mon profil',
        logout: 'Se déconnecter',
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

    fixture = TestBed.createComponent(UserMenu);
    component = fixture.componentInstance;
    element = fixture.nativeElement;

    fixture.detectChanges();
    await fixture.whenStable();

    menuButton = element.querySelector<HTMLButtonElement>('.user-menu')!;
  });

  // Vérifier que le composant est créé correctement.
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Vérifier l'affichage du nom complet.
  it('should display the full name of the authenticated user', () => {
    const name = element.querySelector('.user-name');

    expect(name?.textContent?.trim()).toBe('Robert Desmarais');
  });

  // Utiliser le nom d'utilisateur lorsque le nom complet est absent.
  it('should display the username when the full name is empty', () => {
    fakeAuthService.user.set({
      ...fakeUser,
      first_name: '',
      last_name: '',
    });

    fixture.detectChanges();

    const name = element.querySelector('.user-name');

    expect(name?.textContent?.trim()).toBe('fleet_manager');
  });

  // Vérifier l'affichage du premier groupe.
  it('should display the first user group', () => {
    const group = element.querySelector('.group-name');

    expect(group?.textContent?.trim()).toBe('Fleet Manager');
    expect(element.querySelector('.group-count')).toBeNull();
  });

  // Vérifier le nombre de groupes supplémentaires.
  it('should display the number of additional groups', () => {
    fakeAuthService.user.set({
      ...fakeUser,
      groups: ['Fleet Manager', 'Inspector', 'Supervisor'],
    });

    fixture.detectChanges();

    const group = element.querySelector('.group-name');
    const count = element.querySelector('.group-count');

    expect(group?.textContent?.trim()).toBe('Fleet Manager');
    expect(count?.textContent?.trim()).toBe('+2');
  });

  // Masquer le menu lorsqu'aucun utilisateur n'est connecté.
  it('should hide the menu when no user is authenticated', () => {
    fakeAuthService.user.set(null);

    fixture.detectChanges();

    expect(element.querySelector('.user-menu')).toBeNull();
    expect(element.querySelector('.user-dropdown')).toBeNull();
  });

  // Vérifier l'ouverture et la fermeture du menu.
  it('should toggle the dropdown when clicking the menu button', () => {
    expect(element.querySelector('.user-dropdown')).toBeNull();

    openMenu();

    expect(element.querySelector('.user-dropdown')).not.toBeNull();
    expect(menuButton.getAttribute('aria-expanded')).toBe('true');

    menuButton.click();
    fixture.detectChanges();

    expect(element.querySelector('.user-dropdown')).toBeNull();
    expect(menuButton.getAttribute('aria-expanded')).toBe('false');
  });

  // Fermer le menu lorsque l'utilisateur clique à l'extérieur.
  it('should close the dropdown when clicking outside', () => {
    openMenu();

    expect(element.querySelector('.user-dropdown')).not.toBeNull();

    document.body.click();
    fixture.detectChanges();

    expect(element.querySelector('.user-dropdown')).toBeNull();
  });

  // Fermer le menu avec Échap et redonner le focus au bouton.
  it('should close the dropdown and restore focus when pressing Escape', () => {
    openMenu();

    getLogoutButton().focus();

    document.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
      }),
    );

    fixture.detectChanges();

    expect(element.querySelector('.user-dropdown')).toBeNull();
    expect(document.activeElement).toBe(menuButton);
  });

  // Vérifier que le service de déconnexion est appelé.
  it('should call the authentication service when logging out', () => {
    openMenu();
    clickLogout();

    expect(fakeAuthService.logout).toHaveBeenCalledTimes(1);
  });

  // Empêcher plusieurs clics pendant la déconnexion.
  it('should disable the logout button while logging out', () => {
    const pendingLogout = new Subject<void>();
    logoutResponse = pendingLogout;

    openMenu();
    clickLogout();

    expect(getLogoutButton().disabled).toBe(true);

    clickLogout();

    expect(fakeAuthService.logout).toHaveBeenCalledTimes(1);

    pendingLogout.complete();
  });

  // Afficher le spinner pendant l'attente de la réponse.
  it('should display the spinner while logging out', () => {
    const pendingLogout = new Subject<void>();
    logoutResponse = pendingLogout;

    openMenu();

    expect(element.querySelector('app-spinner')).toBeNull();

    clickLogout();

    expect(getLogoutButton().querySelector('app-spinner')).not.toBeNull();

    pendingLogout.complete();
    fixture.detectChanges();

    expect(element.querySelector('app-spinner')).toBeNull();
  });

  // Rediriger vers la connexion après une déconnexion réussie.
  it('should navigate to login after successful logout', () => {
    openMenu();
    clickLogout();

    expect(fakeRouter.navigate).toHaveBeenCalledWith(['/login']);
  });

  // Afficher une erreur locale lorsque la déconnexion échoue.
  it('should display a local error when logout fails', () => {
    logoutResponse = throwError(() => new Error('Unexpected error'));

    openMenu();
    clickLogout();

    const error = element.querySelector('.logout-error');

    expect(error?.textContent?.trim()).toBe('Une erreur inattendue est survenue.');

    expect(fakeRouter.navigate).not.toHaveBeenCalled();
  });

  // Ne pas répéter une erreur déjà affichée dans le bandeau global.
  it('should not display a local error for global errors', () => {
    openMenu();

    for (const code of [HTTP_ERRORS.NETWORK_ERROR, HTTP_ERRORS.SERVER_ERROR]) {
      logoutResponse = throwError(() => ({ code }));

      clickLogout();

      expect(element.querySelector('.logout-error')).toBeNull();
      expect(fakeRouter.navigate).not.toHaveBeenCalled();
    }
  });

  // Réactiver le bouton après un échec de déconnexion.
  it('should enable the logout button after a failed logout', () => {
    const pendingLogout = new Subject<void>();
    logoutResponse = pendingLogout;

    openMenu();
    clickLogout();

    expect(getLogoutButton().disabled).toBe(true);

    pendingLogout.error(new Error('Logout failed'));
    fixture.detectChanges();

    expect(getLogoutButton().disabled).toBe(false);
    expect(element.querySelector('app-spinner')).toBeNull();
  });

  // Effacer l'ancienne erreur lors d'une nouvelle tentative.
  it('should clear the previous error when retrying logout', () => {
    logoutResponse = throwError(() => new Error('Logout failed'));

    openMenu();
    clickLogout();

    expect(element.querySelector('.logout-error')).not.toBeNull();

    const pendingLogout = new Subject<void>();
    logoutResponse = pendingLogout;

    clickLogout();

    expect(element.querySelector('.logout-error')).toBeNull();

    pendingLogout.complete();
  });
});
