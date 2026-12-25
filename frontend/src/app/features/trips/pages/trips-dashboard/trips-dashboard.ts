import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  imports: [RouterOutlet, TranslatePipe],
  selector: 'app-trips-dashboard',
  styleUrl: './trips-dashboard.scss',
  templateUrl: './trips-dashboard.html',
})
export class TripsDashboard {}
