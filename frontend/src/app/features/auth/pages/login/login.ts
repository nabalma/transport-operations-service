import { Component, signal } from '@angular/core';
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
  ],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login {
  protected readonly showPassword = signal(false);

  protected togglePasswordVisibility(): void {
    this.showPassword.update((value) => !value);
  }
  protected readonly currentYear = new Date().getFullYear();
}
