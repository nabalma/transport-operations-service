import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ActivatedRoute } from '@angular/router';
import { BackLink } from '@app/shared/components/back-link/back-link';

import { StatusBadge } from '@app/shared/components/status-badge/status-badge';
import { CarrierDetailService } from './services/carrier-detail.service';

@Component({
  imports: [StatusBadge, TranslatePipe, BackLink],
  selector: 'app-carrier-detail',
  styleUrl: './carrier-detail.scss',
  templateUrl: './carrier-detail.html',
})
export class CarrierDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly carrierDetailService = inject(CarrierDetailService);

  readonly carrier = this.carrierDetailService.carrier;
  readonly loading = this.carrierDetailService.loading;

  constructor() {
    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.carrierDetailService.load(id);
    }
  }
}
