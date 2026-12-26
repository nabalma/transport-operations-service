import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  imports: [TranslatePipe],
  selector: 'app-defects',
  styleUrl: './defects.scss',
  templateUrl: './defects.html',
})
export class Defects {}
