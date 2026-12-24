import { Component, input } from '@angular/core';
import { TankerTruck } from '@app/shared/icons/tanker-truck/tanker-truck';
import { LucideRoute, LucideLayoutGrid } from '@lucide/angular';

@Component({
  imports: [TankerTruck, LucideRoute, LucideLayoutGrid],
  selector: 'app-module-icon',
  styleUrl: './module-icon.scss',
  templateUrl: './module-icon.html',
})
export class ModuleIcon {
  readonly module = input.required<string>();
}
