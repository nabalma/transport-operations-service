import { Service, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';

import { FleetService } from '@app/api/orval/fleet';
import type {
  ActiveFleetVehicleListResponse,
  CarrierSummary,
  Vehicle,
} from '@app/api/orval/models';

@Service()
export class VehicleListService {
  private readonly fleetApi = inject(FleetService);

  readonly vehicles = signal<readonly Vehicle[]>([]);
  readonly carriers = signal<readonly CarrierSummary[]>([]);
  readonly totalCount = signal(0);
  readonly loading = signal(false);
  readonly error = signal(false);

  load(): void {
    this.loading.set(true);
    this.error.set(false);

    this.fleetApi
      .fleetVehiclesInFleetRetrieve<ActiveFleetVehicleListResponse>()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          this.vehicles.set(response.results);
          this.carriers.set(response.filters.carriers);
          this.totalCount.set(response.count);
        },
        error: () => {
          this.error.set(true);
        },
      });
  }
}
