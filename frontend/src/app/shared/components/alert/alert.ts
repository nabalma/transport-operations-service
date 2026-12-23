import { Component, input } from '@angular/core';
import { LucideInfo, LucideCircleExclamationPoint } from '@lucide/angular';

type AlertType = 'info' | 'success' | 'warning' | 'error';

@Component({
  imports: [LucideInfo, LucideCircleExclamationPoint],
  selector: 'app-alert',
  styleUrl: './alert.scss',
  templateUrl: './alert.html',
})
export class Alert {
  readonly type = input<AlertType>('info');
}
