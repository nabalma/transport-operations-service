import { Component, computed, inject } from '@angular/core';
import { AuthService } from '@app/core/auth/auth.service';
import { TranslatePipe } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { LucideChevronDown } from '@lucide/angular';
import { DropdownDirective } from '@app/shared/directives/dropdown/dropdown.directive';
import { NavigationService } from '@app/core/navigation/navigation.service';
import { ModuleIcon } from '@app/shared/components/module-icon/module-icon';

@Component({
  imports: [TranslatePipe, ModuleIcon, LucideChevronDown, DropdownDirective],
  selector: 'app-module-selector',
  styleUrl: './module-selector.scss',
  templateUrl: './module-selector.html',
})
export class ModuleSelector {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly navigationService = inject(NavigationService);

  protected readonly modules = this.authService.modules;
  protected readonly hasMultipleModules = this.authService.hasMultipleModules;

  protected readonly activeModule = computed(() => {
    const path = this.navigationService.segments()[0];

    return this.modules().find((module) => module === path);
  });

  protected selectModule(module: string): void {
    this.router.navigateByUrl(`/${module}`);
  }
}
