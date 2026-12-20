import { HTTP_ERROR_MESSAGES, type HttpErrorCode } from '@app/core/constants/http-errors';

// Retrouver la clé de traduction correspondant à une erreur HTTP.
export function getHttpErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    // Récupérer le code de l'erreur.
    const code = error.code;
    if (typeof code === 'string' && Object.hasOwn(HTTP_ERROR_MESSAGES, code)) {
      return HTTP_ERROR_MESSAGES[code as HttpErrorCode];
    }
  }

  return 'common.errors.unexpected';
}
