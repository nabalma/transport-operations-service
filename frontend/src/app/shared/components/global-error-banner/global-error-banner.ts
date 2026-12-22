import { Component, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { GlobalErrorService } from '@app/core/global-error/global-error.service';

import { TranslatePipe } from '@ngx-translate/core';
import { HTTP_ERROR_MESSAGES } from '@app/core/constants/http-errors';
import { LucideTriangleExclamationPoint, LucideRefreshCw } from '@lucide/angular';

import { AuthService } from '@app/core/auth/auth.service';

@Component({
  imports: [TranslatePipe, LucideTriangleExclamationPoint, LucideRefreshCw],
  selector: 'app-global-error-banner',
  styleUrl: './global-error-banner.scss',
  templateUrl: './global-error-banner.html',
})
export class GlobalErrorBanner {
  private readonly globalErrorService = inject(GlobalErrorService);
  private readonly authService = inject(AuthService);

  // Consulter l'erreur globale actuelle.
  protected readonly error = this.globalErrorService.error;

  // Associer chaque code d'erreur à sa clé de traduction.
  protected readonly errorMessages = HTTP_ERROR_MESSAGES;

  // Indiquer qu'une actualisation est en cours.
  protected readonly isRefreshing = signal(false);

  // Vérifier la disponibilité du serveur et restaurer la session.
  protected refresh(): void {
    if (this.isRefreshing()) {
      return;
    }

    this.isRefreshing.set(true);

    this.authService
      .restoreSession()
      .pipe(finalize(() => this.isRefreshing.set(false)))
      .subscribe();
  }
}
