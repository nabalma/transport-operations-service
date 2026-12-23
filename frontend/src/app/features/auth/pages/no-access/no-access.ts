import { Component, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Button } from '@app/shared/components/button/button';
import { LucideRefreshCw } from '@lucide/angular';

import { AuthService } from '@app/core/auth/auth.service';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { getHomeRoute } from '@app/core/utils/home-route';

import { Alert } from '@app/shared/components/alert/alert';

import { getHttpErrorMessage, isGlobalError } from '@app/core/utils/http-error';

@Component({
  imports: [TranslatePipe, Button, LucideRefreshCw, Alert],
  selector: 'app-no-access',
  styleUrl: './no-access.scss',
  templateUrl: './no-access.html',
})
export class NoAccess {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly isRefreshing = signal(false);
  protected readonly accessChecked = signal(false);
  protected readonly refreshError = signal<string | null>(null);

  protected refreshAccess(): void {
    this.refreshError.set(null);
    this.accessChecked.set(false);
    this.isRefreshing.set(true);

    this.authService
      .refreshCurrentUser()
      .pipe(finalize(() => this.isRefreshing.set(false)))
      .subscribe({
        next: (user) => {
          if (user === null) {
            this.router.navigate(['/login']);
            return;
          }

          if (user.modules.length === 0) {
            this.accessChecked.set(true);
            return;
          }

          const destination = getHomeRoute(user.modules);
          this.router.navigateByUrl(destination);
        },
        error: (error: unknown) => {
          // Éviter de répéter une erreur déjà affichée dans le bandeau global.
          if (isGlobalError(error)) {
            return;
          }

          // Mémoriser les autres erreurs pour les afficher sur la page.
          this.refreshError.set(getHttpErrorMessage(error));
        },
      });
  }
}
