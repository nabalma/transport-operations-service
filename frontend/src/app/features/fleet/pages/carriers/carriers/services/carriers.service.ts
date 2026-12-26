import { Service, inject, signal } from '@angular/core';
import type { Carrier } from '@app/api/orval/models';
import { FleetService } from '@app/api/orval/fleet';
import { finalize } from 'rxjs';

@Service()
export class CarriersService {
  private readonly fleetApi = inject(FleetService);

  readonly carriers = signal<Carrier[]>([]);
  readonly loading = signal(false);

  load(): void {
    this.loading.set(true);

    this.fleetApi
      .fleetCarriersList()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (carriers) => {
          this.carriers.set(carriers);
        },
        error: () => {
          // L'intercepteur global gère déjà les erreurs réseau et serveur.
        },
      });
  }
}
