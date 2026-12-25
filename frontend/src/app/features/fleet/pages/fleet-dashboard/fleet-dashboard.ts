import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  imports: [RouterOutlet, TranslatePipe],
  selector: 'app-fleet-dashboard',
  styleUrl: './fleet-dashboard.scss',
  templateUrl: './fleet-dashboard.html',
})
export class FleetDashboard {}
