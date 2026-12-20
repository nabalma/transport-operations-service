import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import type { CurrentUser, Login } from '@app/api/orval/models';
import { AuthService } from './auth.service';

import { HTTP_ERRORS } from '@app/core/constants/http-errors';

describe('AuthService', () => {
  let service: AuthService;
  let httpTesting: HttpTestingController;

  // Identifiants fictifs utilisés pour les tests.
  const credentials: Login = {
    username: 'fleet_manager',
    password: 'test-password',
  };

  // Simuler les informations retournées par Django.
  const currentUser: CurrentUser = {
    id: 3,
    username: 'fleet_manager',
    first_name: '',
    last_name: '',
    groups: ['Fleet Manager'],
    modules: ['fleet'],
  };

  // Préparer l'environnement avant chaque test.
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(AuthService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  // Vérifier qu'aucune requête HTTP inattendue ne reste en attente.
  afterEach(() => {
    httpTesting.verify();
  });

  // Vérifier la création du service d'authentification.
  it('should create the authentication service', () => {
    expect(service).toBeTruthy();
  });

  // Vérifier qu'aucun utilisateur n'est mémorisé initialement.
  it('should initialize the current user to null', () => {
    expect(service.user()).toBeNull();
  });

  // Vérifier que la demande CSRF précède la connexion.
  it('should request the CSRF cookie before login', () => {
    // Act
    service.login(credentials).subscribe();

    // Assert
    const csrfRequest = httpTesting.expectOne('/api/auth/csrf/');
    expect(csrfRequest.request.method).toBe('GET');

    // La connexion doit attendre la réponse CSRF.
    httpTesting.expectNone('/api/auth/login/');

    csrfRequest.flush(null, {
      status: 204,
      statusText: 'No Content',
    });

    const loginRequest = httpTesting.expectOne('/api/auth/login/');

    expect(loginRequest.request.method).toBe('POST');
    expect(loginRequest.request.body).toEqual(credentials);

    loginRequest.flush(currentUser);
  });

  // Vérifier la mémorisation de l'utilisateur après une connexion réussie.
  it('should store the current user after successful login', async () => {
    // Act
    const result = firstValueFrom(service.login(credentials));

    httpTesting.expectOne('/api/auth/csrf/').flush(null, {
      status: 204,
      statusText: 'No Content',
    });

    httpTesting.expectOne('/api/auth/login/').flush(currentUser);

    // Assert
    expect(await result).toEqual(currentUser);
    expect(service.user()).toEqual(currentUser);
  });

  // Vérifier le comportement en cas d'identifiants incorrects.
  it('should keep the current user null when login fails', async () => {
    // Act
    const result = firstValueFrom(service.login(credentials));

    httpTesting.expectOne('/api/auth/csrf/').flush(null, {
      status: 204,
      statusText: 'No Content',
    });

    httpTesting.expectOne('/api/auth/login/').flush(
      {
        code: 'INVALID_CREDENTIALS',
        detail: 'Identifiant ou mot de passe incorrect.',
      },
      { status: 400, statusText: 'Bad Request' },
    );

    // Assert
    await expect(result).rejects.toMatchObject({
      code: HTTP_ERRORS.INVALID_CREDENTIALS,
      originalError: {
        status: 400,
      },
    });
    expect(service.user()).toBeNull();
  });

  // Conserver les autres erreurs de validation retournées par Django.
  it('should preserve other validation errors', async () => {
    // Act
    const result = firstValueFrom(service.login(credentials));

    httpTesting.expectOne('/api/auth/csrf/').flush(null, {
      status: 204,
      statusText: 'No Content',
    });

    httpTesting.expectOne('/api/auth/login/').flush(
      {
        username: ['Ce champ est obligatoire.'],
      },
      { status: 400, statusText: 'Bad Request' },
    );

    // Assert
    await expect(result).rejects.toMatchObject({
      status: 400,
      error: {
        username: ['Ce champ est obligatoire.'],
      },
    });

    expect(service.user()).toBeNull();
  });

  // Empêcher la connexion lorsque la demande CSRF échoue.
  it('should not attempt login when the CSRF request fails', async () => {
    // Act
    const result = firstValueFrom(service.login(credentials));

    httpTesting
      .expectOne('/api/auth/csrf/')
      .flush(
        { detail: 'CSRF request failed' },
        { status: 500, statusText: 'Internal Server Error' },
      );

    // Assert
    await expect(result).rejects.toMatchObject({ status: 500 });

    httpTesting.expectNone('/api/auth/login/');
    expect(service.user()).toBeNull();
  });

  // Vérifier la récupération des informations de l'utilisateur connecté.
  it('should retrieve the current user', async () => {
    // Act
    const result = firstValueFrom(service.getCurrentUser());

    const request = httpTesting.expectOne('/api/auth/me/');

    expect(request.request.method).toBe('GET');

    request.flush(currentUser);

    // Assert
    expect(await result).toEqual(currentUser);
  });
});
