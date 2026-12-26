import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  imports: [TranslatePipe],
  selector: 'app-downtimes',
  styleUrl: './downtimes.scss',
  templateUrl: './downtimes.html',
})
export class Downtimes {}
