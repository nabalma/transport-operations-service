import { Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LucideEye, LucideEyeOff, LucideUser, LucideLock, LucideArrowRight } from '@lucide/angular';

@Component({
  imports: [TranslatePipe, LucideEye, LucideEyeOff, LucideUser, LucideLock, LucideArrowRight],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login {
  protected readonly showPassword = signal(false);

  protected togglePasswordVisibility(): void {
    this.showPassword.update((value) => !value);
  }
}
