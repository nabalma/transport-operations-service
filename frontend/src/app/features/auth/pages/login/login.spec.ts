import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { firstValueFrom, Observable, of, Subject, throwError } from 'rxjs';

import { Login } from './login';
import { AuthService } from '@app/core/auth/auth.service';
import { HTTP_ERRORS } from '@app/core/constants/http-errors';

import type { CurrentUser } from '@app/api/orval/models';

import { Router } from '@angular/router';
import { vi } from 'vitest';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let passwordInput: HTMLInputElement;
  let toggleButton: HTMLButtonElement;
  let usernameInput: HTMLInputElement;
  let submitButton: HTMLButtonElement;

  // Simuler un utilisateur connecté ayant accès au module Fleet.
  const fakeUser: CurrentUser = {
    id: 3,
    username: 'fleet_manager',
    first_name: '',
    last_name: '',
    groups: ['Fleet Manager'],
    modules: ['fleet'],
  };

  // Simuler la navigation pendant les tests.
  const fakeRouter = {
    navigateByUrl: vi.fn().mockResolvedValue(true),
  };

  // Définir la réponse simulée du service d'authentification.
  let loginResponse: Observable<CurrentUser>;

  // Simuler le service d'authentification pendant les tests.
  const fakeAuthService = {
    login: () => loginResponse,
  };

  // Remplir les champs du formulaire de connexion.
  function fillLoginForm(): void {
    usernameInput.value = 'fleet_manager';
    usernameInput.dispatchEvent(new Event('input'));

    passwordInput.value = 'test-password';
    passwordInput.dispatchEvent(new Event('input'));

    fixture.detectChanges();
  }

  beforeEach(async () => {
    // Réinitialiser la réponse du service avant chaque test.
    loginResponse = of(fakeUser);
    fakeRouter.navigateByUrl.mockClear();

    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        provideTranslateService(),
        { provide: AuthService, useValue: fakeAuthService },
        { provide: Router, useValue: fakeRouter },
      ],
    }).compileComponents();

    // Fournir les traductions nécessaires aux tests.
    const translate = TestBed.inject(TranslateService);

    translate.setTranslation('fr', {
      auth: {
        errors: {
          invalidCredentials: 'Identifiant ou mot de passe incorrect.',
        },
      },
      common: {
        errors: {
          network: 'Impossible de joindre le serveur. Vérifiez votre connexion Internet.',
          server: 'Le serveur est temporairement indisponible. Veuillez réessayer plus tard.',
        },
      },
    });

    await firstValueFrom(translate.use('fr'));

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;

    await fixture.whenStable();

    passwordInput = fixture.nativeElement.querySelector('#password');
    toggleButton = fixture.nativeElement.querySelector('.password-field button');
    usernameInput = fixture.nativeElement.querySelector('#username');
    submitButton = fixture.nativeElement.querySelector('button[type="submit"]');
  });

  // ====================
  // CRÉATION DU COMPOSANT
  // ====================

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // ====================
  // VISIBILITÉ DU MOT DE PASSE
  // ====================

  it('should hide the password by default', () => {
    expect(passwordInput.type).toBe('password');
  });

  it('should show the password when clicking the eye button', () => {
    toggleButton.click();
    fixture.detectChanges();

    expect(passwordInput.type).toBe('text');
  });

  it('should hide the password after clicking the eye button twice', () => {
    toggleButton.click();
    fixture.detectChanges();

    toggleButton.click();
    fixture.detectChanges();

    expect(passwordInput.type).toBe('password');
  });

  // ====================
  // LOGO ET COPYRIGHT
  // ====================

  it('should display the logo', () => {
    const logo = fixture.nativeElement.querySelector('app-logo');

    expect(logo).toBeTruthy();
  });

  it('should display the current year in the footer', () => {
    const footer = fixture.nativeElement.querySelector('.login-footer');
    const currentYear = new Date().getFullYear();

    expect(footer.textContent).toContain(currentYear.toString());
  });

  // ====================
  // VALIDATION DU FORMULAIRE
  // ====================

  it('should not display validation errors on initial load', () => {
    const errors = fixture.nativeElement.querySelectorAll('.form-error');

    expect(errors.length).toBe(0);
  });

  it('should display an error when leaving the username field empty', () => {
    usernameInput.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    const error = usernameInput.closest('.form-group')?.querySelector('.form-error');

    expect(error).toBeTruthy();
  });

  it('should display an error when leaving the password field empty', () => {
    passwordInput.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    const error = passwordInput.closest('.form-group')?.querySelector('.form-error');

    expect(error).toBeTruthy();
  });

  it('should display both errors when submitting an empty form', () => {
    submitButton.click();
    fixture.detectChanges();

    const errors = fixture.nativeElement.querySelectorAll('.form-error');

    expect(errors.length).toBe(2);
  });

  it('should not display validation errors when both fields are filled', () => {
    fillLoginForm();

    submitButton.click();
    fixture.detectChanges();

    const errors = fixture.nativeElement.querySelectorAll('.form-error');

    expect(errors.length).toBe(0);
  });

  // ====================
  // ERREURS DE CONNEXION
  // ====================

  // Afficher un message lorsque les identifiants sont incorrects.
  it('should display an error for invalid credentials', () => {
    // Arrange
    loginResponse = throwError(() => ({
      code: HTTP_ERRORS.INVALID_CREDENTIALS,
    }));

    fillLoginForm();

    // Act
    submitButton.click();
    fixture.detectChanges();

    // Assert
    const error = fixture.nativeElement.querySelector('.login-error');

    expect(error).toBeTruthy();
    expect(error.textContent).toContain('Identifiant ou mot de passe incorrect.');
  });

  // Ne pas afficher localement une erreur réseau.
  it('should not display network errors in the login form', () => {
    // Arrange
    loginResponse = throwError(() => ({
      code: HTTP_ERRORS.NETWORK_ERROR,
    }));

    fillLoginForm();

    // Act
    submitButton.click();
    fixture.detectChanges();

    // Assert
    const error = fixture.nativeElement.querySelector('.login-error');

    expect(error).toBeNull();
  });

  // Ne pas afficher localement une erreur serveur.
  it('should not display server errors in the login form', () => {
    // Arrange
    loginResponse = throwError(() => ({
      code: HTTP_ERRORS.SERVER_ERROR,
    }));

    fillLoginForm();

    // Act
    submitButton.click();
    fixture.detectChanges();

    // Assert
    const error = fixture.nativeElement.querySelector('.login-error');

    expect(error).toBeNull();
  });

  // Effacer l'ancienne erreur dès le début d'une nouvelle tentative.
  it('should clear the previous error when submitting again', () => {
    // Première tentative avec des identifiants incorrects.
    loginResponse = throwError(() => ({
      code: HTTP_ERRORS.INVALID_CREDENTIALS,
    }));

    fillLoginForm();

    submitButton.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.login-error')).toBeTruthy();

    // Simuler une nouvelle requête en attente de réponse.
    const pendingResponse = new Subject<CurrentUser>();
    loginResponse = pendingResponse;

    // Deuxième tentative de connexion.
    submitButton.click();
    fixture.detectChanges();

    // Vérifier que l'ancienne erreur a disparu pendant l'attente.
    expect(fixture.nativeElement.querySelector('.login-error')).toBeNull();

    pendingResponse.complete();
  });

  // ====================
  // REDIRECTION APRÈS CONNEXION
  // ====================

  // Rediriger vers la page sans accès si aucun module n'est disponible.
  it('should redirect to no-access when the user has no modules', () => {
    loginResponse = of({ ...fakeUser, modules: [] });

    fillLoginForm();
    submitButton.click();

    expect(fakeRouter.navigateByUrl).toHaveBeenCalledWith('/no-access');
  });

  // Rediriger directement vers le seul module accessible.
  it('should redirect to fleet when the user has only fleet access', () => {
    loginResponse = of({ ...fakeUser, modules: ['fleet'] });

    fillLoginForm();
    submitButton.click();

    expect(fakeRouter.navigateByUrl).toHaveBeenCalledWith('/fleet');
  });

  // Rediriger vers l’espace de travail lorsque plusieurs modules sont accessibles.
  it('should redirect to modules when the user has multiple modules', () => {
    loginResponse = of({ ...fakeUser, modules: ['fleet', 'trips'] });

    fillLoginForm();
    submitButton.click();

    expect(fakeRouter.navigateByUrl).toHaveBeenCalledWith('/workspace');
  });
});
