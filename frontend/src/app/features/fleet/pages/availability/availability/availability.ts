import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  imports: [TranslatePipe],
  selector: 'app-availability',
  styleUrl: './availability.scss',
  templateUrl: './availability.html',
})
export class Availability {}
