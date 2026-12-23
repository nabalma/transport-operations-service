import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Button } from './button';
import { Component, signal } from '@angular/core';

// Simuler une page qui utilise notre bouton partagé.
@Component({
  imports: [Button],
  template: `
    <app-button [loading]="loading()">
      <span buttonIcon>★</span>
      <span>Enregistrer</span>
    </app-button>
  `,
})
class TestHostComponent {
  readonly loading = signal(false);
}

describe('Button', () => {
  let component: Button;
  let fixture: ComponentFixture<Button>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Button, TestHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(Button);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Vérifier que le bouton est activé par défaut.
  it('should be enabled by default', () => {
    const element: HTMLElement = fixture.nativeElement;
    const button = element.querySelector('button');

    expect(button?.disabled).toBe(false);
  });

  // Vérifier que le parent peut désactiver le bouton.
  it('should disable the button when disabled is true', () => {
    // Arrange
    const element: HTMLElement = fixture.nativeElement;

    // Act
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();

    // Assert
    const button = element.querySelector('button');

    expect(button?.disabled).toBe(true);
  });

  // Vérifier que le bouton est désactivé pendant l'attente.
  it('should disable the button when loading is true', () => {
    // Arrange
    const element: HTMLElement = fixture.nativeElement;

    // Act
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();

    // Assert
    const button = element.querySelector('button');

    expect(button?.disabled).toBe(true);
  });

  // Vérifier que le spinner apparaît pendant l'attente.
  it('should display the spinner when loading is true', () => {
    // Arrange
    const element: HTMLElement = fixture.nativeElement;

    // Act
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();

    // Assert
    expect(element.querySelector('app-spinner')).not.toBeNull();
  });

  // Vérifier que le spinner disparaît après l'attente.
  it('should hide the spinner when loading ends', () => {
    // Arrange
    const element: HTMLElement = fixture.nativeElement;

    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();

    expect(element.querySelector('app-spinner')).not.toBeNull();

    // Act
    fixture.componentRef.setInput('loading', false);
    fixture.detectChanges();

    // Assert
    expect(element.querySelector('app-spinner')).toBeNull();
  });

  // Vérifier que le texte fourni par le parent est affiché.
  it('should display the projected button text', () => {
    const hostFixture = TestBed.createComponent(TestHostComponent);
    hostFixture.detectChanges();

    const element: HTMLElement = hostFixture.nativeElement;
    const button = element.querySelector('button');

    expect(button?.textContent).toContain('Enregistrer');
  });

  // Vérifier que l'icône est projetée au bon emplacement.
  it('should project the icon into the button icon container', () => {
    // Arrange
    const hostFixture = TestBed.createComponent(TestHostComponent);
    hostFixture.detectChanges();

    // Act
    const element: HTMLElement = hostFixture.nativeElement;
    const icon = element.querySelector('.button-icon [buttonIcon]');

    // Assert
    expect(icon).not.toBeNull();
    expect(icon?.textContent?.trim()).toBe('★');
  });

  // Vérifier que l'icône est masquée pendant l'attente.
  it('should hide the projected icon while loading', () => {
    // Arrange
    const hostFixture = TestBed.createComponent(TestHostComponent);
    hostFixture.detectChanges();

    const element: HTMLElement = hostFixture.nativeElement;
    const icon = element.querySelector<HTMLElement>('.button-icon')!;

    expect(getComputedStyle(icon).display).not.toBe('none');

    // Act
    hostFixture.componentInstance.loading.set(true);
    hostFixture.detectChanges();

    // Assert
    expect(element.querySelector('button.loading')).not.toBeNull();
    expect(element.querySelector('app-spinner')).not.toBeNull();
    expect(getComputedStyle(icon).display).toBe('none');
  });
});
