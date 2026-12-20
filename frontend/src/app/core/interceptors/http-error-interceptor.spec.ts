import { HttpErrorResponse, HttpRequest, HttpResponse } from '@angular/common/http';
import { firstValueFrom, of, throwError } from 'rxjs';

import { HTTP_ERRORS } from '@app/core/constants/http-errors';
import { httpErrorInterceptor } from './http-error-interceptor';

describe('httpErrorInterceptor', () => {
  const request = new HttpRequest('GET', '/api/test/');

  // Vérifier qu'une réponse réussie est transmise sans modification.
  it('should pass successful responses through unchanged', async () => {
    // Arrange
    const response = new HttpResponse({
      status: 200,
      body: { message: 'Success' },
    });

    // Act
    const result = firstValueFrom(httpErrorInterceptor(request, () => of(response)));

    // Assert
    expect(await result).toBe(response);
  });

  // Identifier une erreur réseau et conserver l'erreur originale.
  it('should identify network errors', async () => {
    // Arrange
    const error = new HttpErrorResponse({
      status: 0,
      statusText: 'Unknown Error',
    });

    // Act
    const result = firstValueFrom(httpErrorInterceptor(request, () => throwError(() => error)));

    // Assert
    await expect(result).rejects.toEqual({
      code: HTTP_ERRORS.NETWORK_ERROR,
      originalError: error,
    });
  });

  // Identifier les erreurs serveur et conserver l'erreur originale.
  it('should identify server errors', async () => {
    // Arrange
    const error = new HttpErrorResponse({
      status: 502,
      statusText: 'Bad Gateway',
    });

    // Act
    const result = firstValueFrom(httpErrorInterceptor(request, () => throwError(() => error)));

    // Assert
    await expect(result).rejects.toEqual({
      code: HTTP_ERRORS.SERVER_ERROR,
      originalError: error,
    });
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
    const result = firstValueFrom(httpErrorInterceptor(request, () => throwError(() => error)));

    // Assert
    await expect(result).rejects.toBe(error);
  });

  // Transmettre les erreurs qui ne sont pas des erreurs HTTP.
  it('should preserve non-HTTP errors', async () => {
    // Arrange
    const error = new Error('Unexpected JavaScript error');

    // Act
    const result = firstValueFrom(httpErrorInterceptor(request, () => throwError(() => error)));

    // Assert
    await expect(result).rejects.toBe(error);
  });
});
