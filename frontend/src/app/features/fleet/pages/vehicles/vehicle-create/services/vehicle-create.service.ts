import { Service, inject, signal } from '@angular/core';
import { FleetService } from '@app/api/orval/fleet';
import { finalize, Observable } from 'rxjs';
import type { Carrier, FleetCarriersListParams, VehicleCreate } from '@app/api/orval/models';

export type VehicleCreatePayload = Pick<
  VehicleCreate,
  | 'carrier'
  | 'tractor_registration'
  | 'tractor_manufacture_year'
  | 'tanker_registration'
  | 'tanker_manufacture_year'
  | 'vehicle_coupling_start_date'
  | 'vehicle_coupling_end_date'
  | 'tanker_compartments'
>;

@Service()
export class VehicleCreateService {
  private readonly fleetApi = inject(FleetService);

  readonly carriers = signal<readonly Carrier[]>([]);
  readonly loading = signal(false);
  readonly error = signal(false);

  create(payload: VehicleCreatePayload): Observable<VehicleCreate> {
    this.loading.set(true);

    return this.fleetApi.fleetVehiclesCreate(payload).pipe(finalize(() => this.loading.set(false)));
  }

  load(): void {
    const params: FleetCarriersListParams = {
      status: 'ACTIVE',
      page_size: 100,
    };

    this.loading.set(true);
    this.error.set(false);

    this.fleetApi
      .fleetCarriersList(params)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          this.carriers.set(response.results);
        },
        error: () => {
          this.error.set(true);
        },
      });
  }
}
