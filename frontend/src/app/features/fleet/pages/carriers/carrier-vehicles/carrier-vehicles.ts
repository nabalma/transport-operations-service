import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { CarrierVehiclesService } from './services/carrier-vehicles.service';
import { StatusBadge } from '@app/shared/components/status-badge/status-badge';
import { TranslatePipe } from '@ngx-translate/core';

import { BackLink } from '@app/shared/components/back-link/back-link';

@Component({
  imports: [StatusBadge, TranslatePipe, BackLink],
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

  constructor() {
    const carrierId = this.route.snapshot.paramMap.get('id');

    if (carrierId) {
      this.carrierVehiclesService.loadByCarrier(carrierId);
    }
  }
}
