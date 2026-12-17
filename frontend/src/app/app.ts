import { Component, inject } from '@angular/core';
import { AuthService } from '@app/core/auth/auth.service';
import { RouterOutlet } from '@angular/router';
import { AsyncPipe } from '@angular/common';

@Component({
  imports: [RouterOutlet, AsyncPipe],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  private readonly authService = inject(AuthService);
  protected readonly currentUser$ = this.authService.getCurrentUser();
}
