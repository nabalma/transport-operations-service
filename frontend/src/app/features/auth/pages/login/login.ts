import { Component, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import {
  LucideEye,
  LucideEyeOff,
  LucideUser,
  LucideLock,
  LucideArrowRight,
  LucideCircleQuestionMark,
  LucideCircleExclamationPoint,
} from '@lucide/angular';
import { Logo } from '@app/shared/components/logo/logo';
import { LanguageSelector } from '@app/shared/components/language-selector/language-selector';
import { ThemeSelector } from '@app/shared/components/theme-selector/theme-selector';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';

import { AuthService } from '@app/core/auth/auth.service';
import { getHttpErrorMessage, isGlobalError } from '@app/core/utils/http-error';

import { finalize } from 'rxjs';

import { Spinner } from '@app/shared/components/spinner/spinner';
import { Footer } from '@app/shared/components/footer/footer';

import { Router } from '@angular/router';
import { getHomeRoute } from '@app/core/utils/home-route';

@Component({
  imports: [
    TranslatePipe,
    LucideEye,
    LucideEyeOff,
    LucideUser,
    LucideLock,
    LucideArrowRight,
    Logo,
    LucideCircleQuestionMark,
    LanguageSelector,
    ThemeSelector,
    ReactiveFormsModule,
    Spinner,
    Footer,
    LucideCircleExclamationPoint,
  ],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly showPassword = signal(false);

  // Indiquer qu'une tentative de connexion est en cours.
  protected readonly isLoading = signal(false);

  // Mémoriser la clé du message d'erreur à afficher.
  protected readonly loginError = signal<string | null>(null);

  protected togglePasswordVisibility(): void {
    this.showPassword.update((value) => !value);
  }

  protected readonly loginForm = new FormGroup({
    username: new FormControl('', {
      nonNullable: true,
      validators: Validators.required,
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: Validators.required,
    }),
  });

  protected onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.loginError.set(null);
    this.isLoading.set(true);
    const credentials = this.loginForm.getRawValue();
    this.authService
      .login(credentials)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (user) => {
          const destination = getHomeRoute(user.modules);
          this.router.navigateByUrl(destination);
        },
        error: (error: unknown) => {
          // Ignorer les erreurs déjà affichées dans le bandeau global.
          if (isGlobalError(error)) {
            return;
          }

          this.loginError.set(getHttpErrorMessage(error));
        },
      });
  }
}
