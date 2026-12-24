import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Footer } from '@app/shared/components/footer/footer';
import { Header } from '@app/shared/layouts/header/header';
import { Sidebar } from '@app/shared/layouts/sidebar/sidebar';
import { AuthService } from '@app/core/auth/auth.service';
import { Breadcrumb } from '@app/shared/components/breadcrumb/breadcrumb';

@Component({
  imports: [RouterOutlet, Header, Footer, Sidebar, Breadcrumb],
  selector: 'app-app-layout',
  styleUrl: './app-layout.scss',
  templateUrl: './app-layout.html',
})
export class AppLayout {
  private readonly authService = inject(AuthService);
  protected readonly user = this.authService.user;
}
