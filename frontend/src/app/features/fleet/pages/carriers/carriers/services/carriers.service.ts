import { Service, inject, signal } from '@angular/core';
import type { Carrier, FleetCarriersListParams } from '@app/api/orval/models';
import { FleetService } from '@app/api/orval/fleet';
import { finalize } from 'rxjs';

@Service()
export class CarriersService {
  private readonly fleetApi = inject(FleetService);
  private currentParams: FleetCarriersListParams = {};
  readonly pageSize = 1;

  readonly carriers = signal<Carrier[]>([]);
  readonly loading = signal(false);
  readonly totalCount = signal(0);
  readonly nextPage = signal<string | null>(null);
  readonly previousPage = signal<string | null>(null);
  readonly currentPage = signal(1);

  load(params?: FleetCarriersListParams): void {
    const requestParams: FleetCarriersListParams = {
      ...params,
      page_size: this.pageSize,
    };

    this.currentParams = requestParams;
    this.currentPage.set(requestParams.page ?? 1);
    this.loading.set(true);

    this.fleetApi
      .fleetCarriersList(requestParams)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          this.carriers.set(response.results);
          this.totalCount.set(response.count);
          this.nextPage.set(response.next ?? null);
          this.previousPage.set(response.previous ?? null);
        },
        error: () => {
          // L'intercepteur global gère déjà les erreurs réseau et serveur.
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
