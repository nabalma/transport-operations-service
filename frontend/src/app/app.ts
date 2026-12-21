import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { GlobalErrorBanner } from '@app/shared/components/global-error-banner/global-error-banner';

@Component({
  imports: [RouterOutlet, GlobalErrorBanner],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {}
