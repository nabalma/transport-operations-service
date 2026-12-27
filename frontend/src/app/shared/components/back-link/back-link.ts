import { Location } from '@angular/common';
import { Component, input, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  imports: [TranslatePipe],
  selector: 'app-back-link',
  styleUrl: './back-link.scss',
  templateUrl: './back-link.html',
})
export class BackLink {
  private readonly location = inject(Location);
  readonly labelKey = input.required<string>();

  goBack(): void {
    this.location.back();
  }
}
