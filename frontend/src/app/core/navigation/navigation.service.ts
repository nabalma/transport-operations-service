import { Service, inject, computed } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';

@Service()
export class NavigationService {
  private readonly router = inject(Router);
  private readonly navigationEnd = toSignal(
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)),
  );
  readonly currentUrl = computed(() => this.navigationEnd()?.urlAfterRedirects ?? this.router.url);
  readonly segments = computed(() => {
    const url = this.router.parseUrl(this.currentUrl());

    return url.root.children['primary']?.segments.map((segment) => segment.path) ?? [];
  });
}
