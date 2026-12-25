import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet, TranslatePipe],
  selector: 'app-maintenance-layout',
  styleUrl: './maintenance-layout.scss',
  templateUrl: './maintenance-layout.html',
})
export class MaintenanceLayout {}
