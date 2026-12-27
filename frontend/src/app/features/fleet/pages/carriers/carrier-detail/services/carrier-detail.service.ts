import { Service, inject, signal } from '@angular/core';
import type { Carrier } from '@app/api/orval/models';
import { FleetService } from '@app/api/orval/fleet';
import { finalize } from 'rxjs';

@Service()
export class CarrierDetailService {
  private readonly fleetApi = inject(FleetService);

  readonly carrier = signal<Carrier | null>(null);
  readonly loading = signal(false);

  load(id: string): void {
    this.loading.set(true);

    this.fleetApi
      .fleetCarriersRetrieve(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (carrier) => {
          this.carrier.set(carrier);
        },
        error: () => {
          // L'intercepteur global gère les erreurs réseau et serveur.
        },
      });
  }
}
