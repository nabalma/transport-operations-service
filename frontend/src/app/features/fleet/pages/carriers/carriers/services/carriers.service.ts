import { Service, inject, signal } from '@angular/core';
import type { Carrier, FleetCarriersListParams } from '@app/api/orval/models';
import { FleetService } from '@app/api/orval/fleet';
import { finalize } from 'rxjs';

@Service()
export class CarriersService {
  private readonly fleetApi = inject(FleetService);

  readonly carriers = signal<Carrier[]>([]);
  readonly loading = signal(false);

  load(params?: FleetCarriersListParams): void {
    this.loading.set(true);

    this.fleetApi
      .fleetCarriersList(params)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          this.carriers.set(response.results);
        },
        error: () => {
          // L'intercepteur global gère déjà les erreurs réseau et serveur.
        },
      });
  }
}
