import { Component, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import {
  LucideEye,
  LucideEyeOff,
  LucideUser,
  LucideLock,
  LucideArrowRight,
  LucideCircleQuestionMark,
} from '@lucide/angular';
import { Logo } from '@app/shared/components/logo/logo';
import { LanguageSelector } from '@app/shared/components/language-selector/language-selector';
import { ThemeSelector } from '@app/shared/components/theme-selector/theme-selector';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';

import { AuthService } from '@app/core/auth/auth.service';

import { finalize } from 'rxjs';

import { Spinner } from '@app/shared/components/spinner/spinner';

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
  ],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login {
  private readonly authService = inject(AuthService);
  protected readonly showPassword = signal(false);
  protected readonly currentYear = new Date().getFullYear();

  // Indiquer qu'une tentative de connexion est en cours.
  protected readonly isLoading = signal(false);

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
    this.isLoading.set(true);
    const credentials = this.loginForm.getRawValue();
    this.authService
      .login(credentials)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe();
  }
}
