import { Component, computed, inject } from '@angular/core';
import { ModuleSelector } from '@app/shared/components/module-selector/module-selector';
import { SidebarMenu } from './sidebar-menu/sidebar-menu';
import { NavigationService } from '@app/core/navigation/navigation.service';
import { MODULES } from '@app/core/constants/modules';

@Component({
  imports: [ModuleSelector, SidebarMenu],
  selector: 'app-sidebar',
  styleUrl: './sidebar.scss',
  templateUrl: './sidebar.html',
})
export class Sidebar {
  private readonly navigationService = inject(NavigationService);

  protected readonly activeModule = this.navigationService.activeModule;

  protected readonly activeModuleConfig = computed(() => {
    const module = this.activeModule();

    return module ? MODULES[module] : null;
  });
}
