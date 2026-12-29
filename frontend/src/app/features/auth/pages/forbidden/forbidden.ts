import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { BackLink } from '@app/shared/components/back-link/back-link';

@Component({
  imports: [TranslatePipe, BackLink],
  selector: 'app-forbidden',
  styleUrl: './forbidden.scss',
  templateUrl: './forbidden.html',
})
export class Forbidden {}
