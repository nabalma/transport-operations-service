import { Component, inject, computed } from '@angular/core';
import { AuthService } from '@app/core/auth/auth.service';
import { NavigationService } from '@app/core/navigation/navigation.service';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

interface BreadcrumbItem {
  label: string;
  url: string;
}

@Component({
  imports: [RouterLink, TranslatePipe],
  selector: 'app-breadcrumb',
  styleUrl: './breadcrumb.scss',
  templateUrl: './breadcrumb.html',
})
export class Breadcrumb {
  private readonly authService = inject(AuthService);
  private readonly navigationService = inject(NavigationService);

  private readonly modules = this.authService.modules;
  private readonly hasMultipleModules = this.authService.hasMultipleModules;
  private readonly segments = this.navigationService.segments;

  protected readonly items = computed<BreadcrumbItem[]>(() => {
    const items: BreadcrumbItem[] = [];

    if (this.hasMultipleModules()) {
      items.push({
        label: 'breadcrumb.workspace',
        url: '/workspace',
      });
    }

    const module = this.segments()[0];

    if (module && this.modules().includes(module)) {
      items.push({
        label: `modules.${module}`,
        url: `/${module}`,
      });
    }

    return items;
  });
}
