import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  imports: [TranslatePipe],
  selector: 'app-preventive',
  styleUrl: './preventive.scss',
  templateUrl: './preventive.html',
})
export class Preventive {}
