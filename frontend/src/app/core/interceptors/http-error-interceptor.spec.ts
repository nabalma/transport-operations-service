import { HttpErrorResponse, HttpRequest, HttpResponse } from '@angular/common/http';
import { firstValueFrom, of, throwError } from 'rxjs';
import { TestBed } from '@angular/core/testing';

import { HTTP_ERRORS } from '@app/core/constants/http-errors';
import { httpErrorInterceptor } from './http-error-interceptor';

import { GlobalErrorService } from '@app/core/global-error/global-error.service';

describe('httpErrorInterceptor', () => {
  let globalErrorService: GlobalErrorService;

  beforeEach(() => {
    globalErrorService = TestBed.inject(GlobalErrorService);
  });
  const request = new HttpRequest('GET', '/api/test/');

  // Exécuter l'intercepteur dans le contexte d'injection d'Angular.
  const runInterceptor: typeof httpErrorInterceptor = (req, next) =>
    TestBed.runInInjectionContext(() => httpErrorInterceptor(req, next));

  // Vérifier qu'une réponse réussie est transmise sans modification.
  it('should pass successful responses through unchanged', async () => {
    // Arrange
    globalErrorService.showError(HTTP_ERRORS.SERVER_ERROR);
    const response = new HttpResponse({
      status: 200,
      body: { message: 'Success' },
    });

    // Act
    const result = firstValueFrom(runInterceptor(request, () => of(response)));

    // Assert
    expect(await result).toBe(response);
    expect(globalErrorService.error()).toBeNull();
  });

  // Identifier une erreur réseau et conserver l'erreur originale.
  it('should identify network errors', async () => {
    // Arrange
    const error = new HttpErrorResponse({
      status: 0,
      statusText: 'Unknown Error',
    });

    // Act
    const result = firstValueFrom(runInterceptor(request, () => throwError(() => error)));

    // Assert
    await expect(result).rejects.toEqual({
      code: HTTP_ERRORS.NETWORK_ERROR,
      originalError: error,
    });
    expect(globalErrorService.error()).toBe(HTTP_ERRORS.NETWORK_ERROR);
  });

  // Identifier les erreurs serveur et conserver l'erreur originale.
  it('should identify server errors', async () => {
    // Arrange
    const error = new HttpErrorResponse({
      status: 502,
      statusText: 'Bad Gateway',
    });

    // Act
    const result = firstValueFrom(runInterceptor(request, () => throwError(() => error)));

    // Assert
    await expect(result).rejects.toEqual({
      code: HTTP_ERRORS.SERVER_ERROR,
      originalError: error,
    });
    expect(globalErrorService.error()).toBe(HTTP_ERRORS.SERVER_ERROR);
  });

  // Transmettre les erreurs métier sans les modifier.
  it('should preserve HTTP 400 errors', async () => {
    // Arrange
    const error = new HttpErrorResponse({
      status: 400,
      statusText: 'Bad Request',
      error: {
        detail: 'Identifiant ou mot de passe incorrect.',
      },
    });

    // Act
    const result = firstValueFrom(runInterceptor(request, () => throwError(() => error)));

    // Assert
    await expect(result).rejects.toBe(error);
  });

  // Transmettre les erreurs qui ne sont pas des erreurs HTTP.
  it('should preserve non-HTTP errors', async () => {
    // Arrange
    const error = new Error('Unexpected JavaScript error');

    // Act
    const result = firstValueFrom(runInterceptor(request, () => throwError(() => error)));

    // Assert
    await expect(result).rejects.toBe(error);
  });

  // Conserver l'erreur globale lorsqu'une requête hors API réussit.
  it('should not clear global errors for non-API requests', async () => {
    // Arrange
    globalErrorService.showError(HTTP_ERRORS.SERVER_ERROR);

    const translationRequest = new HttpRequest('GET', '/i18n/fr.json');
    const response = new HttpResponse({ status: 200 });

    // Act
    await firstValueFrom(runInterceptor(translationRequest, () => of(response)));

    // Assert
    expect(globalErrorService.error()).toBe(HTTP_ERRORS.SERVER_ERROR);
  });

  // Ne pas signaler globalement une erreur provenant d'une requête hors API.
  it('should ignore errors from non-API requests', async () => {
    // Arrange
    const translationRequest = new HttpRequest('GET', '/i18n/fr.json');

    const error = new HttpErrorResponse({
      status: 500,
      statusText: 'Internal Server Error',
    });

    // Act
    const result = firstValueFrom(
      runInterceptor(translationRequest, () => throwError(() => error)),
    );

    // Assert
    await expect(result).rejects.toBe(error);
    expect(globalErrorService.error()).toBeNull();
  });

  // Ne pas afficher le bandeau pour une erreur de validation.
  it('should not show a global error for HTTP 400', async () => {
    // Arrange
    const error = new HttpErrorResponse({
      status: 400,
      statusText: 'Bad Request',
    });

    // Act
    const result = firstValueFrom(runInterceptor(request, () => throwError(() => error)));

    // Assert
    await expect(result).rejects.toBe(error);
    expect(globalErrorService.error()).toBeNull();
  });

  // Ne pas afficher le bandeau pour une erreur de permission.
  it('should not show a global error for HTTP 403', async () => {
    // Arrange
    const error = new HttpErrorResponse({
      status: 403,
      statusText: 'Forbidden',
    });

    // Act
    const result = firstValueFrom(runInterceptor(request, () => throwError(() => error)));

    // Assert
    await expect(result).rejects.toBe(error);
    expect(globalErrorService.error()).toBeNull();
  });
});
