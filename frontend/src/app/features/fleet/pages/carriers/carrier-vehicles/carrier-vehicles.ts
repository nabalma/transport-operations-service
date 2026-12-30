import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { CarrierVehiclesService } from './services/carrier-vehicles.service';
import { StatusBadge } from '@app/shared/components/status-badge/status-badge';
import { TranslatePipe } from '@ngx-translate/core';

import { BackLink } from '@app/shared/components/back-link/back-link';
import { Pagination } from '@app/shared/components/pagination/pagination';
import type { Vehicle } from '@app/api/orval/models';

@Component({
  imports: [StatusBadge, TranslatePipe, BackLink, Pagination],
  selector: 'app-carrier-vehicles',
  styleUrl: './carrier-vehicles.scss',
  templateUrl: './carrier-vehicles.html',
})
export class CarrierVehicles {
  private readonly route = inject(ActivatedRoute);
  private readonly carrierVehiclesService = inject(CarrierVehiclesService);

  readonly vehicles = this.carrierVehiclesService.vehicles;
  readonly carrier = this.carrierVehiclesService.carrier;
  readonly loading = this.carrierVehiclesService.loading;

  readonly totalCount = this.carrierVehiclesService.totalCount;
  readonly currentPage = this.carrierVehiclesService.currentPage;
  readonly pageSize = this.carrierVehiclesService.pageSize;

  onPageChange(page: number): void {
    const carrierId = this.route.snapshot.paramMap.get('id');

    if (carrierId) {
      this.carrierVehiclesService.loadByCarrier(carrierId, page);
    }
  }

  getTotalCapacity(vehicle: Vehicle): number {
    return vehicle.tanker_compartments.reduce(
      (total, compartment) => total + compartment.capacity_liters,
      0,
    );
  }

  constructor() {
    const carrierId = this.route.snapshot.paramMap.get('id');

    if (carrierId) {
      this.carrierVehiclesService.loadByCarrier(carrierId);
    }
  }
}
