import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  imports: [TranslatePipe],
  selector: 'app-inspections',
  styleUrl: './inspections.scss',
  templateUrl: './inspections.html',
})
export class Inspections {}
