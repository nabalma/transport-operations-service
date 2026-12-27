import { Component, effect, ElementRef, input, output, viewChild } from '@angular/core';

export type ConfirmationDialogType = 'info' | 'warning' | 'danger';

@Component({
  selector: 'app-confirmation-dialog',
  styleUrl: './confirmation-dialog.scss',
  templateUrl: './confirmation-dialog.html',
})
export class ConfirmationDialog {
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  readonly isOpen = input(false);
  readonly type = input<ConfirmationDialogType>('info');
  readonly title = input('');
  readonly message = input('');
  readonly confirmLabel = input('');
  readonly cancelLabel = input('Annuler');

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  constructor() {
    effect(() => {
      const dialogElement = this.dialog().nativeElement;

      if (this.isOpen() && !dialogElement.open) {
        dialogElement.showModal();
      }

      if (!this.isOpen() && dialogElement.open) {
        dialogElement.close();
      }
    });
  }

  onCancel(event: Event): void {
    event.preventDefault();
    this.cancelled.emit();
  }
}
