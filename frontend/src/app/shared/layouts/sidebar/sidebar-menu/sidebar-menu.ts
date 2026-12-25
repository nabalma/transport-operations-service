import { Component, computed, inject } from '@angular/core';
import { NavigationService } from '@app/core/navigation/navigation.service';
import { AuthService } from '@app/core/auth/auth.service';
import { MODULES, OVERVIEW } from '@app/core/constants/modules';
import { TranslatePipe } from '@ngx-translate/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  imports: [TranslatePipe, LucideDynamicIcon, RouterLink, RouterLinkActive],
  selector: 'app-sidebar-menu',
  styleUrl: './sidebar-menu.scss',
  templateUrl: './sidebar-menu.html',
})
export class SidebarMenu {
  private readonly navigationService = inject(NavigationService);
  private readonly authService = inject(AuthService);

  // Mettre la configuration de la vue d'ensemble à disposition du HTML.
  protected readonly overview = OVERVIEW;

  protected readonly activeModule = this.navigationService.activeModule;

  // Récupérer les menus autorisés du module actif.
  protected readonly accessibleMenus = computed(() => {
    const module = this.activeModule();

    if (!module) {
      return [];
    }

    return this.authService.menus()[module] ?? [];
  });

  // Récupérer la configuration du module actif.
  protected readonly moduleConfig = computed(() => {
    const module = this.activeModule();

    return module ? MODULES[module] : undefined;
  });

  // Récupérer les configurations des menus du module actif.
  protected readonly menuItems = computed(() => {
    const config = this.moduleConfig();

    if (!config) {
      return [];
    }

    const allowedMenus: readonly string[] = this.accessibleMenus();

    return Object.entries(config.menus).filter(([id]) => allowedMenus.includes(id));
  });
}
