import { Component, input } from '@angular/core';
import { LucideCircleCheck, LucideInfo, LucideCircleExclamationPoint } from '@lucide/angular';

type AlertType = 'info' | 'success' | 'warning' | 'error';

@Component({
  imports: [LucideCircleCheck, LucideInfo, LucideCircleExclamationPoint],
  selector: 'app-alert',
  styleUrl: './alert.scss',
  templateUrl: './alert.html',
})
export class Alert {
  readonly type = input<AlertType>('info');
  readonly fullWidth = input(false);
}
