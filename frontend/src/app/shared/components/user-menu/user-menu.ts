import { Component, computed, inject, signal } from '@angular/core';
import { AuthService } from '@app/core/auth/auth.service';
import { LucideUser, LucideChevronDown, LucideLogOut } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { Spinner } from '@app/shared/components/spinner/spinner';
import { getHttpErrorMessage, isGlobalError } from '@app/core/utils/http-error';
import { DropdownDirective } from '@app/shared/directives/dropdown/dropdown.directive';

@Component({
  imports: [LucideUser, LucideChevronDown, LucideLogOut, TranslatePipe, Spinner, DropdownDirective],
  selector: 'app-user-menu',
  styleUrl: './user-menu.scss',
  templateUrl: './user-menu.html',
})
export class UserMenu {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly user = this.authService.user;

  protected readonly isLoggingOut = signal(false);
  protected readonly logoutError = signal<string | null>(null);

  protected readonly displayName = computed(() => {
    const user = this.user();

    if (user === null) {
      return '';
    }

    const fullName = `${user.first_name} ${user.last_name}`.trim();

    return fullName || user.username;
  });

  protected logout(): void {
    this.logoutError.set(null);
    this.isLoggingOut.set(true);

    this.authService
      .logout()
      .pipe(finalize(() => this.isLoggingOut.set(false)))
      .subscribe({
        next: () => {
          this.router.navigate(['/login']);
        },
        error: (error: unknown) => {
          if (isGlobalError(error)) {
            return;
          }

          this.logoutError.set(getHttpErrorMessage(error));
        },
      });
  }
}
