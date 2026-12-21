import { HTTP_ERRORS } from '@app/core/constants/http-errors';
import { getHttpErrorMessage, isGlobalError } from './http-error';

// ====================
// IDENTIFICATION DES ERREURS GLOBALES
// ====================

describe('isGlobalError', () => {
  // Reconnaître une erreur réseau.
  it('should identify a network error', () => {
    expect(isGlobalError({ code: HTTP_ERRORS.NETWORK_ERROR })).toBe(true);
  });

  // Reconnaître une erreur serveur.
  it('should identify a server error', () => {
    expect(isGlobalError({ code: HTTP_ERRORS.SERVER_ERROR })).toBe(true);
  });

  // Exclure les identifiants incorrects des erreurs globales.
  it('should reject invalid credentials as a global error', () => {
    expect(isGlobalError({ code: HTTP_ERRORS.INVALID_CREDENTIALS })).toBe(false);
  });

  // Ignorer une erreur inconnue.
  it('should reject an unknown error code', () => {
    expect(isGlobalError({ code: 'UNKNOWN_ERROR' })).toBe(false);
  });

  // Accepter une valeur nulle sans provoquer d'exception.
  it('should return false for null', () => {
    expect(isGlobalError(null)).toBe(false);
  });

  // Accepter une valeur indéfinie sans provoquer d'exception.
  it('should return false for undefined', () => {
    expect(isGlobalError(undefined)).toBe(false);
  });

  // Ignorer un objet sans code d'erreur.
  it('should return false for an object without a code', () => {
    expect(isGlobalError({})).toBe(false);
  });
});

// ====================
// TRADUCTION DES ERREURS
// ====================

describe('getHttpErrorMessage', () => {
  // Retrouver la clé de traduction d'une erreur réseau.
  it('should return the network error translation key', () => {
    const error = { code: HTTP_ERRORS.NETWORK_ERROR };

    expect(getHttpErrorMessage(error)).toBe('common.errors.network');
  });

  // Retrouver la clé de traduction d'une erreur serveur.
  it('should return the server error translation key', () => {
    const error = { code: HTTP_ERRORS.SERVER_ERROR };

    expect(getHttpErrorMessage(error)).toBe('common.errors.server');
  });

  // Retrouver la clé des identifiants incorrects.
  it('should return the invalid credentials translation key', () => {
    const error = { code: HTTP_ERRORS.INVALID_CREDENTIALS };

    expect(getHttpErrorMessage(error)).toBe('auth.errors.invalidCredentials');
  });

  // Utiliser le message générique pour une erreur inconnue.
  it('should return the fallback key for an unknown code', () => {
    expect(getHttpErrorMessage({ code: 'UNKNOWN_ERROR' })).toBe('common.errors.unexpected');
  });

  // Utiliser le message générique en présence d'une valeur nulle.
  it('should return the fallback key for null', () => {
    expect(getHttpErrorMessage(null)).toBe('common.errors.unexpected');
  });

  // Utiliser le message générique en l'absence de code.
  it('should return the fallback key when the code is missing', () => {
    expect(getHttpErrorMessage({})).toBe('common.errors.unexpected');
  });

  // Ignorer les propriétés héritées du prototype JavaScript.
  it('should reject inherited property names', () => {
    expect(getHttpErrorMessage({ code: 'toString' })).toBe('common.errors.unexpected');
  });
});
