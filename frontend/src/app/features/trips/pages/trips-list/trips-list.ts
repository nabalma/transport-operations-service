import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  imports: [TranslatePipe],
  selector: 'app-trips-list',
  styleUrl: './trips-list.scss',
  templateUrl: './trips-list.html',
})
export class TripsList {}
