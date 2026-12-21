// Identifier les erreurs techniques communes à l'application.
export const HTTP_ERRORS = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  SERVER_ERROR: 'SERVER_ERROR',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
} as const;

// Associer les erreurs HTTP communes à leurs clés de traduction.
export const HTTP_ERROR_MESSAGES = {
  [HTTP_ERRORS.NETWORK_ERROR]: 'common.errors.network',
  [HTTP_ERRORS.SERVER_ERROR]: 'common.errors.server',
  [HTTP_ERRORS.INVALID_CREDENTIALS]: 'auth.errors.invalidCredentials',
} as const;

// Définir les codes d'erreur HTTP acceptés.
export type HttpErrorCode = keyof typeof HTTP_ERROR_MESSAGES;

// Définir les erreurs pouvant être affichées dans le bandeau global.
export type GlobalErrorCode = typeof HTTP_ERRORS.NETWORK_ERROR | typeof HTTP_ERRORS.SERVER_ERROR;
