import { Component, input } from '@angular/core';
import { Spinner } from '@app/shared/components/spinner/spinner';

@Component({
  imports: [Spinner],
  selector: 'app-button',
  styleUrl: './button.scss',
  templateUrl: './button.html',
})
export class Button {
  readonly disabled = input(false);
  readonly loading = input(false);
}
