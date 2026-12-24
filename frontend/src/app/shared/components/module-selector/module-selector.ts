import { Component, computed, inject } from '@angular/core';
import { AuthService } from '@app/core/auth/auth.service';
import { TranslatePipe } from '@ngx-translate/core';
import { TankerTruck } from '@app/shared/icons/tanker-truck/tanker-truck';
import { Router } from '@angular/router';
import { LucideChevronDown } from '@lucide/angular';
import { DropdownDirective } from '@app/shared/directives/dropdown/dropdown.directive';
import { NavigationService } from '@app/core/navigation/navigation.service';

@Component({
  imports: [TranslatePipe, TankerTruck, LucideChevronDown, DropdownDirective],
  selector: 'app-module-selector',
  styleUrl: './module-selector.scss',
  templateUrl: './module-selector.html',
})
export class ModuleSelector {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly navigationService = inject(NavigationService);

  protected readonly user = this.authService.user;
  protected readonly modules = computed(() => this.user()?.modules ?? []);
  protected readonly hasMultipleModules = computed(() => this.modules().length > 1);

  protected readonly activeModule = computed(() => {
    const path = this.navigationService.segments()[0];

    return this.modules().find((module) => module === path);
  });

  protected selectModule(module: string): void {
    this.router.navigateByUrl(`/${module}`);
  }
}
