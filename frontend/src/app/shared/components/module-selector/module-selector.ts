import { Component, computed, inject } from '@angular/core';
import { AuthService } from '@app/core/auth/auth.service';
import { TranslatePipe } from '@ngx-translate/core';
import { TankerTruck } from '@app/shared/icons/tanker-truck/tanker-truck';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { LucideChevronDown } from '@lucide/angular';
import { DropdownDirective } from '@app/shared/directives/dropdown/dropdown.directive';

@Component({
  imports: [TranslatePipe, TankerTruck, LucideChevronDown, DropdownDirective],
  selector: 'app-module-selector',
  styleUrl: './module-selector.scss',
  templateUrl: './module-selector.html',
})
export class ModuleSelector {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  private readonly navigationEnd = toSignal(
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)),
  );

  private readonly currentUrl = computed(
    () => this.navigationEnd()?.urlAfterRedirects ?? this.router.url,
  );

  protected readonly user = this.authService.user;
  protected readonly modules = computed(() => this.user()?.modules ?? []);
  protected readonly hasMultipleModules = computed(() => this.modules().length > 1);

  protected readonly activeModule = computed(() => {
    const url = this.router.parseUrl(this.currentUrl());
    const path = url.root.children['primary']?.segments[0]?.path;

    return this.modules().find((module) => module === path);
  });

  protected selectModule(module: string): void {
    this.router.navigateByUrl(`/${module}`);
  }
}
