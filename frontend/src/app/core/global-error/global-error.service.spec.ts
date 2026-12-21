import { TestBed } from '@angular/core/testing';

import { GlobalErrorService } from './global-error.service';
import { HTTP_ERRORS } from '@app/core/constants/http-errors';

describe('GlobalErrorService', () => {
  let service: GlobalErrorService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GlobalErrorService);
  });

  // Vérifier la création du service.
  it('should create the service', () => {
    expect(service).toBeTruthy();
  });

  // Vérifier qu'aucune erreur n'est présente initialement.
  it('should initialize the error to null', () => {
    expect(service.error()).toBeNull();
  });

  // Mémoriser une erreur réseau.
  it('should store a network error', () => {
    service.showError(HTTP_ERRORS.NETWORK_ERROR);

    expect(service.error()).toBe(HTTP_ERRORS.NETWORK_ERROR);
  });

  // Mémoriser une erreur serveur.
  it('should store a server error', () => {
    service.showError(HTTP_ERRORS.SERVER_ERROR);

    expect(service.error()).toBe(HTTP_ERRORS.SERVER_ERROR);
  });

  // Remplacer une erreur existante par une nouvelle erreur.
  it('should replace the previous error', () => {
    service.showError(HTTP_ERRORS.NETWORK_ERROR);
    service.showError(HTTP_ERRORS.SERVER_ERROR);

    expect(service.error()).toBe(HTTP_ERRORS.SERVER_ERROR);
  });

  // Effacer une erreur existante.
  it('should clear the current error', () => {
    service.showError(HTTP_ERRORS.SERVER_ERROR);

    service.clearError();

    expect(service.error()).toBeNull();
  });

  // Permettre l'effacement même lorsqu'aucune erreur n'existe.
  it('should remain null when clearing an empty error', () => {
    service.clearError();

    expect(service.error()).toBeNull();
  });
});
