import { Service, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';

import { FleetService } from '@app/api/orval/fleet';
import type {
  ActiveFleetVehicleListResponse,
  FleetVehiclesInFleetRetrieveParams,
  CarrierSummary,
  Vehicle,
} from '@app/api/orval/models';

@Service()
export class VehicleListService {
  private readonly fleetApi = inject(FleetService);
  private currentParams: FleetVehiclesInFleetRetrieveParams = {};

  readonly vehicles = signal<readonly Vehicle[]>([]);
  readonly carriers = signal<readonly CarrierSummary[]>([]);
  readonly totalCount = signal(0);
  readonly loading = signal(false);
  readonly error = signal(false);

  readonly pageSize = 20;
  readonly currentPage = signal(1);

  load(params?: FleetVehiclesInFleetRetrieveParams): void {
    const requestParams: FleetVehiclesInFleetRetrieveParams = {
      ...params,
      page_size: this.pageSize,
    };

    this.currentParams = requestParams;
    this.currentPage.set(requestParams.page ?? 1);
    this.loading.set(true);
    this.error.set(false);

    this.fleetApi
      .fleetVehiclesInFleetRetrieve<ActiveFleetVehicleListResponse>(requestParams)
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

  loadPage(page: number): void {
    this.load({
      ...this.currentParams,
      page,
    });
  }
}
