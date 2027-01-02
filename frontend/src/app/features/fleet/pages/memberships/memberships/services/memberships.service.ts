import { Service, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';

import { FleetService } from '@app/api/orval/fleet';
import type {
  CarrierSummary,
  FleetVehiclesAwaitingFleetEntryParams,
  VehicleMembershipEligibleSummary,
  VehicleMembershipRequestWithDocumentsInput,
} from '@app/api/orval/models';

@Service()
export class MembershipsService {
  private readonly fleetApi = inject(FleetService);
  private currentParams: FleetVehiclesAwaitingFleetEntryParams = {};

  readonly vehicles = signal<readonly VehicleMembershipEligibleSummary[]>([]);
  readonly carriers = signal<readonly CarrierSummary[]>([]);
  readonly totalCount = signal(0);
  readonly loading = signal(false);
  readonly error = signal(false);
  readonly currentPage = signal(1);

  readonly pageSize = 5;

  load(params?: FleetVehiclesAwaitingFleetEntryParams): void {
    const requestParams: FleetVehiclesAwaitingFleetEntryParams = {
      ...params,
      page_size: this.pageSize,
    };

    this.currentParams = requestParams;
    this.currentPage.set(requestParams.page ?? 1);
    this.loading.set(true);
    this.error.set(false);

    this.fleetApi
      .fleetVehiclesAwaitingFleetEntry(requestParams)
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

  submitMembershipRequest(payload: VehicleMembershipRequestWithDocumentsInput) {
    return this.fleetApi.fleetVehicleMembershipRequestsCreate(payload);
  }

  loadMembershipRequestDetails(id: string) {
    return this.fleetApi.fleetVehicleMembershipRequestsRetrieve(id);
  }
}
