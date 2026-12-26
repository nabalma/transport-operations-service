import { Component, computed, input } from '@angular/core';
import { STATUS_VARIANTS } from './status-badge.constants';
import { TranslatePipe } from '@ngx-translate/core';
@Component({
  imports: [TranslatePipe],
  selector: 'app-status-badge',
  styleUrl: './status-badge.scss',
  templateUrl: './status-badge.html',
})
export class StatusBadge {
  readonly status = input.required<string>();

  readonly variant = computed(() => STATUS_VARIANTS[this.status()] ?? 'neutral');
}
