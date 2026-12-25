import { Service, inject, computed } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { AuthService } from '@app/core/auth/auth.service';

@Service()
export class NavigationService {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly navigationEnd = toSignal(
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)),
  );
  readonly currentUrl = computed(() => this.navigationEnd()?.urlAfterRedirects ?? this.router.url);

  // Découper l'URL actuelle en segments pour identifier les différentes parties du chemin.
  readonly segments = computed(() => {
    const url = this.router.parseUrl(this.currentUrl());

    return url.root.children['primary']?.segments.map((segment) => segment.path) ?? [];
  });

  // Déterminer le module actif à partir de l'URL.
  readonly activeModule = computed(() => {
    const path = this.segments()[0];

    return this.authService.modules().find((module) => module === path);
  });
}
