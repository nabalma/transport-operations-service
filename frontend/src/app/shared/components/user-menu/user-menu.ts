import { Component, computed, inject, signal, ElementRef } from '@angular/core';
import { AuthService } from '@app/core/auth/auth.service';
import { LucideUser, LucideChevronDown, LucideLogOut } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { Spinner } from '@app/shared/components/spinner/spinner';
import { getHttpErrorMessage, isGlobalError } from '@app/core/utils/http-error';

@Component({
  imports: [LucideUser, LucideChevronDown, LucideLogOut, TranslatePipe, Spinner],
  selector: 'app-user-menu',
  styleUrl: './user-menu.scss',
  templateUrl: './user-menu.html',
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class UserMenu {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly user = this.authService.user;
  protected readonly isMenuOpen = signal(false);
  protected readonly isLoggingOut = signal(false);
  protected readonly logoutError = signal<string | null>(null);
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly displayName = computed(() => {
    const user = this.user();

    if (user === null) {
      return '';
    }

    const fullName = `${user.first_name} ${user.last_name}`.trim();

    return fullName || user.username;
  });

  protected toggleMenu(): void {
    this.isMenuOpen.update((isOpen) => !isOpen);
  }

  protected onDocumentClick(event: MouseEvent): void {
    const clickedElement = event.target;

    if (clickedElement instanceof Node && !this.elementRef.nativeElement.contains(clickedElement)) {
      this.isMenuOpen.set(false);
    }
  }

  protected onEscape(): void {
    if (!this.isMenuOpen()) {
      return;
    }

    this.isMenuOpen.set(false);

    this.elementRef.nativeElement.querySelector<HTMLButtonElement>('.user-menu')?.focus();
  }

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
