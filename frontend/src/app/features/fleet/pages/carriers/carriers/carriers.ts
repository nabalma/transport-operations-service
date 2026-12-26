import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import {
  LucideBuilding,
  LucideEllipsis,
  LucideEye,
  LucidePlus,
  LucideSearch,
} from '@lucide/angular';
import { TankerTruck } from '@app/shared/icons/tanker-truck/tanker-truck';
import { LucideChevronDown } from '@lucide/angular';
import { DropdownDirective } from '@app/shared/directives/dropdown/dropdown.directive';

@Component({
  imports: [
    TranslatePipe,
    LucideBuilding,
    LucideEllipsis,
    LucideEye,
    LucidePlus,
    LucideSearch,
    TankerTruck,
    LucideChevronDown,
    DropdownDirective,
  ],
  selector: 'app-carriers',
  styleUrl: './carriers.scss',
  templateUrl: './carriers.html',
})
export class Carriers {}
