import { Component, inject, computed } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import {
  LucideBuilding,
  LucideEllipsis,
  LucideEye,
  LucidePlus,
  LucideSearch,
  LucideChevronDown,
} from '@lucide/angular';
import { TankerTruck } from '@app/shared/icons/tanker-truck/tanker-truck';
import { DropdownDirective } from '@app/shared/directives/dropdown/dropdown.directive';
import { CarriersService } from './services/carriers.service';
import { DatePipe } from '@angular/common';
import { StatusBadge } from '@app/shared/components/status-badge/status-badge';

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
    DatePipe,
    StatusBadge,
  ],
  selector: 'app-carriers',
  styleUrl: './carriers.scss',
  templateUrl: './carriers.html',
})
export class Carriers {
  private readonly carriersService = inject(CarriersService);

  readonly carriers = this.carriersService.carriers;
  readonly loading = this.carriersService.loading;
  readonly carrierCount = computed(() => this.carriers().length);

  readonly vehicleCount = computed(() =>
    this.carriers().reduce((total, carrier) => total + (carrier.vehicle_count ?? 0), 0),
  );

  constructor() {
    this.carriersService.load();
  }
}
