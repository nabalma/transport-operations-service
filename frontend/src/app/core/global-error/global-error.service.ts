import { Service, signal } from '@angular/core';
import type { GlobalErrorCode } from '@app/core/constants/http-errors';

@Service()
export class GlobalErrorService {
  // Mémoriser le code de l'erreur globale.
  private readonly currentError = signal<GlobalErrorCode | null>(null);

  // Permettre aux composants de consulter l'erreur.
  readonly error = this.currentError.asReadonly();

  // Signaler une erreur globale.
  showError(code: GlobalErrorCode): void {
    this.currentError.set(code);
  }

  // Effacer l'erreur globale.
  clearError(): void {
    this.currentError.set(null);
  }
}
