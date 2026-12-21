import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { catchError, tap, throwError } from 'rxjs';
import { HTTP_ERRORS, type GlobalErrorCode } from '@app/core/constants/http-errors';
import { inject } from '@angular/core';
import { GlobalErrorService } from '@app/core/global-error/global-error.service';

// Déterminer le code correspondant aux erreurs HTTP communes.
function getHttpErrorCode(status: number): GlobalErrorCode | null {
  if (status === 0) {
    return HTTP_ERRORS.NETWORK_ERROR;
  }

  if (status >= 500 && status < 600) {
    return HTTP_ERRORS.SERVER_ERROR;
  }

  return null;
}

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  // Laisser passer les requêtes qui ne concernent pas notre backend.
  if (!req.url.startsWith('/api/')) {
    return next(req);
  }
  const globalErrorService = inject(GlobalErrorService);

  return next(req).pipe(
    // Effacer l'erreur globale lorsque le backend répond avec succès.
    tap((event) => {
      if (event instanceof HttpResponse) {
        globalErrorService.clearError();
      }
    }),

    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        const code = getHttpErrorCode(error.status);

        if (code !== null) {
          globalErrorService.showError(code);

          return throwError(() => ({
            code,
            originalError: error,
          }));
        }
      }

      return throwError(() => error);
    }),
  );
};
