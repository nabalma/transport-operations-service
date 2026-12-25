import { Component, computed, input } from '@angular/core';
import { LucideDynamicIcon, isLucideIconComponent } from '@lucide/angular';

import { MODULE_ICONS, DEFAULT_MODULE_ICON } from '@app/core/constants/modules';
import { TankerTruck } from '@app/shared/icons/tanker-truck/tanker-truck';

@Component({
  imports: [TankerTruck, LucideDynamicIcon],
  selector: 'app-module-icon',
  styleUrl: './module-icon.scss',
  templateUrl: './module-icon.html',
})
export class ModuleIcon {
  readonly module = input.required<string>();

  // Récupérer l'icône du module ou l'icône par défaut.
  protected readonly icon = computed(() => {
    const module = this.module();

    if (!Object.hasOwn(MODULE_ICONS, module)) {
      return DEFAULT_MODULE_ICON;
    }

    return MODULE_ICONS[module as keyof typeof MODULE_ICONS];
  });

  // Identifier les icônes provenant de Lucide.
  protected readonly isLucideIcon = isLucideIconComponent;
}
