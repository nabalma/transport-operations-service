import { Service, inject, signal } from '@angular/core';
import type { Carrier, Vehicle } from '@app/api/orval/models';
import { FleetService } from '@app/api/orval/fleet';
import { forkJoin, finalize } from 'rxjs';

@Service()
export class CarrierVehiclesService {
  private readonly fleetApi = inject(FleetService);

  readonly carrier = signal<Carrier | null>(null);
  readonly vehicles = signal<Vehicle[]>([]);
  readonly loading = signal(false);

  readonly totalCount = signal(0);
  readonly currentPage = signal(1);
  readonly pageSize = 5;

  loadByCarrier(carrierId: string, page = 1): void {
    this.loading.set(true);
    this.currentPage.set(page);

    forkJoin({
      carrier: this.fleetApi.fleetCarriersRetrieve(carrierId),
      vehicles: this.fleetApi.fleetVehiclesList({
        carrier: carrierId,
        page,
        page_size: this.pageSize,
      }),
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ carrier, vehicles }) => {
          this.carrier.set(carrier);
          this.vehicles.set(vehicles.results);
          this.totalCount.set(vehicles.count);
        },
        error: () => {
          // L'intercepteur global gère les erreurs réseau et serveur.
        },
      });
  }
}
