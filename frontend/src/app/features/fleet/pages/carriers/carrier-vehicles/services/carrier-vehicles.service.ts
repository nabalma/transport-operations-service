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

  loadByCarrier(carrierId: string): void {
    this.loading.set(true);

    forkJoin({
      carrier: this.fleetApi.fleetCarriersRetrieve(carrierId),
      vehicles: this.fleetApi.fleetVehiclesList({ carrier: carrierId }),
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ carrier, vehicles }) => {
          this.carrier.set(carrier);
          this.vehicles.set(vehicles);
        },
        error: () => {
          // L'intercepteur global gère les erreurs réseau et serveur.
        },
      });
  }
}
