import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import type { CurrentUser, Login } from '@app/api/orval/models';
import { AuthService } from './auth.service';

import { HTTP_ERRORS } from '@app/core/constants/http-errors';

import { createFakeUser } from '@app/testing/fixtures/user.fixture';

describe('AuthService', () => {
  let service: AuthService;
  let httpTesting: HttpTestingController;

  // Identifiants fictifs utilisés pour les tests.
  const credentials: Login = {
    username: 'fleet_manager',
    password: 'test-password',
  };

  // Simuler les informations retournées par Django.
  const currentUser = createFakeUser({
    id: 3,
    first_name: '',
    last_name: '',
  });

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

  it('should verify whether the user has a permission', async () => {
    const userWithPermissions = createFakeUser({
      permissions: {
        fleet: {
          carriers: {
            resource: 'fleet.carriers',
            actions: ['create'],
          },
        },
      },
    });

    const result = firstValueFrom(service.refreshCurrentUser());

    const request = httpTesting.expectOne('/api/auth/me/');
    request.flush(userWithPermissions);

    await result;

    expect(service.hasPermission('fleet', 'fleet.carriers', 'create')).toBe(true);

    expect(service.hasPermission('fleet', 'fleet.carriers', 'delete')).toBe(false);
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

  // ====================
  // RESTAURATION DE SESSION
  // ====================

  // Restaurer les informations d'un utilisateur connecté.
  it('should restore an authenticated session', async () => {
    // Act
    const result = firstValueFrom(service.restoreSession());

    const request = httpTesting.expectOne('/api/auth/me/');

    expect(request.request.method).toBe('GET');

    request.flush(currentUser);

    // Assert
    expect(await result).toEqual(currentUser);
    expect(service.user()).toEqual(currentUser);
  });

  // Accepter une session sans utilisateur connecté.
  it('should return null for an anonymous session', async () => {
    // Act
    const result = firstValueFrom(service.restoreSession());

    httpTesting.expectOne('/api/auth/me/').flush(null, {
      status: 200,
      statusText: 'OK',
    });

    // Assert
    expect(await result).toBeNull();
    expect(service.user()).toBeNull();
  });

  // Effacer un utilisateur précédemment connecté lorsque sa session expire.
  it('should clear the current user when the session expires', async () => {
    // Arrange
    const initialSession = firstValueFrom(service.restoreSession());

    httpTesting.expectOne('/api/auth/me/').flush(currentUser);

    await initialSession;

    expect(service.user()).toEqual(currentUser);

    // Act
    const expiredSession = firstValueFrom(service.restoreSession());

    httpTesting.expectOne('/api/auth/me/').flush(null, {
      status: 200,
      statusText: 'OK',
    });

    // Assert
    expect(await expiredSession).toBeNull();
    expect(service.user()).toBeNull();
  });

  // Permettre le démarrage d'Angular lorsque Django est indisponible.
  it('should return null when session restoration fails', async () => {
    // Act
    const result = firstValueFrom(service.restoreSession());

    httpTesting.expectOne('/api/auth/me/').flush(
      {},
      {
        status: 502,
        statusText: 'Bad Gateway',
      },
    );

    // Assert
    expect(await result).toBeNull();
    expect(service.user()).toBeNull();
  });

  // Vérifier que la déconnexion utilise POST sans données.
  it('should send a POST request without a body when logging out', () => {
    // Act
    service.logout().subscribe();

    // Assert
    const request = httpTesting.expectOne('/api/auth/logout/');

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toBeNull();

    request.flush(null, {
      status: 204,
      statusText: 'No Content',
    });
  });

  // Conserver l'utilisateur tant que Django n'a pas répondu.
  it('should keep the current user while logout is pending', () => {
    // Arrange
    service.restoreSession().subscribe();
    httpTesting.expectOne('/api/auth/me/').flush(currentUser);

    expect(service.user()).toEqual(currentUser);

    // Act
    service.logout().subscribe();

    const request = httpTesting.expectOne('/api/auth/logout/');

    // Assert
    expect(service.user()).toEqual(currentUser);

    request.flush(null, {
      status: 204,
      statusText: 'No Content',
    });
  });

  // Effacer l'utilisateur après confirmation de la déconnexion.
  it('should clear the current user after successful logout', async () => {
    // Arrange
    service.restoreSession().subscribe();
    httpTesting.expectOne('/api/auth/me/').flush(currentUser);

    expect(service.user()).toEqual(currentUser);

    // Act
    const result = firstValueFrom(service.logout());

    httpTesting.expectOne('/api/auth/logout/').flush(null, {
      status: 204,
      statusText: 'No Content',
    });

    await result;

    // Assert
    expect(service.user()).toBeNull();
  });

  // Conserver l'utilisateur lorsque la déconnexion échoue.
  it('should keep the current user when logout fails', async () => {
    // Arrange
    service.restoreSession().subscribe();
    httpTesting.expectOne('/api/auth/me/').flush(currentUser);

    expect(service.user()).toEqual(currentUser);

    // Act
    const result = firstValueFrom(service.logout());

    httpTesting.expectOne('/api/auth/logout/').flush(
      { detail: 'Server unavailable' },
      {
        status: 503,
        statusText: 'Service Unavailable',
      },
    );

    // Assert
    await expect(result).rejects.toMatchObject({
      status: 503,
    });

    expect(service.user()).toEqual(currentUser);
  });

  // Actualiser les modules après une modification des permissions.
  it('should update the current user when refreshing access', async () => {
    // Arrange
    const initialUser: CurrentUser = {
      ...currentUser,
      groups: [],
      modules: [],
    };

    service.restoreSession().subscribe();
    httpTesting.expectOne('/api/auth/me/').flush(initialUser);

    expect(service.user()?.modules).toEqual([]);

    // Act
    const result = firstValueFrom(service.refreshCurrentUser());

    httpTesting.expectOne('/api/auth/me/').flush(currentUser);

    // Assert
    expect(await result).toEqual(currentUser);
    expect(service.user()).toEqual(currentUser);
    expect(service.user()?.modules).toEqual(['fleet']);
  });
  // Effacer l'utilisateur si sa session a expiré.
  it('should clear the current user when refreshing an expired session', async () => {
    // Arrange
    service.restoreSession().subscribe();
    httpTesting.expectOne('/api/auth/me/').flush(currentUser);

    expect(service.user()).toEqual(currentUser);

    // Act
    const result = firstValueFrom(service.refreshCurrentUser());

    httpTesting.expectOne('/api/auth/me/').flush(null, {
      status: 200,
      statusText: 'OK',
    });

    // Assert
    expect(await result).toBeNull();
    expect(service.user()).toBeNull();
  });

  // Conserver l'utilisateur si le serveur est indisponible.
  it('should preserve the current user when refreshing fails', async () => {
    // Arrange
    service.restoreSession().subscribe();
    httpTesting.expectOne('/api/auth/me/').flush(currentUser);

    expect(service.user()).toEqual(currentUser);

    // Act
    const result = firstValueFrom(service.refreshCurrentUser());

    httpTesting.expectOne('/api/auth/me/').flush(
      {},
      {
        status: 503,
        statusText: 'Service Unavailable',
      },
    );

    // Assert
    await expect(result).rejects.toMatchObject({
      status: 503,
    });

    expect(service.user()).toEqual(currentUser);
  });
});
