import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { HTTP_ERRORS, type HttpErrorCode } from '@app/core/constants/http-errors';

// Déterminer le code correspondant aux erreurs HTTP communes.
function getHttpErrorCode(status: number): HttpErrorCode | null {
  if (status === 0) {
    return HTTP_ERRORS.NETWORK_ERROR;
  }

  if (status >= 500 && status < 600) {
    return HTTP_ERRORS.SERVER_ERROR;
  }

  return null;
}

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        const code = getHttpErrorCode(error.status);

        if (code !== null) {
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
