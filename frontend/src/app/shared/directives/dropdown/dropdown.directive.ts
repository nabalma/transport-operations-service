import { Directive, signal, ElementRef, inject } from '@angular/core';

@Directive({
  selector: '[appDropdown]',
  exportAs: 'dropdown',
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class DropdownDirective {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly isOpen = signal(false);
  private triggerButton: HTMLButtonElement | null = null;

  toggle(button: HTMLButtonElement): void {
    this.triggerButton = button;
    this.isOpen.update((value) => !value);
  }

  close(): void {
    this.isOpen.set(false);
  }

  protected onDocumentClick(event: MouseEvent): void {
    const clickedElement = event.target;

    if (clickedElement instanceof Node && !this.elementRef.nativeElement.contains(clickedElement)) {
      this.close();
    }
  }

  protected onEscape(): void {
    if (!this.isOpen()) {
      return;
    }

    this.close();
    this.triggerButton?.focus();
  }
}
