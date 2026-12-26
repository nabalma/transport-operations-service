import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  imports: [TranslatePipe],
  selector: 'app-carriers',
  styleUrl: './carriers.scss',
  templateUrl: './carriers.html',
})
export class Carriers {}
