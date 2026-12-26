import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  imports: [TranslatePipe],
  selector: 'app-memberships',
  styleUrl: './memberships.scss',
  templateUrl: './memberships.html',
})
export class Memberships {}
