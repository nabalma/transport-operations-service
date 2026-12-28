import { Service, inject, signal } from '@angular/core';
import type { Carrier, CarrierCreateInput } from '@app/api/orval/models';
import { FleetService } from '@app/api/orval/fleet';
import { finalize, type Observable } from 'rxjs';

@Service()
export class CarrierCreateService {
  private readonly fleetApi = inject(FleetService);

  readonly loading = signal(false);

  create(payload: CarrierCreateInput): Observable<Carrier> {
    this.loading.set(true);

    return this.fleetApi.fleetCarriersCreate(payload).pipe(finalize(() => this.loading.set(false)));
  }
}
