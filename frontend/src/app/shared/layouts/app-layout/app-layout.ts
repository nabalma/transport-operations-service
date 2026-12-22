import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Footer } from '@app/shared/components/footer/footer';
import { Header } from '@app/shared/layouts/header/header';

@Component({
  imports: [RouterOutlet, Header, Footer],
  selector: 'app-app-layout',
  styleUrl: './app-layout.scss',
  templateUrl: './app-layout.html',
})
export class AppLayout {}
