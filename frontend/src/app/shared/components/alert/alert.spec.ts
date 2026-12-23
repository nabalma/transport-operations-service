import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Alert } from './alert';
import { Component } from '@angular/core';

// Simuler un composant parent qui utilise notre alerte.
@Component({
  imports: [Alert],
  template: ` <app-alert type="info"> Aucun module accessible. </app-alert> `,
})
class TestHostComponent {}

describe('Alert', () => {
  let component: Alert;
  let fixture: ComponentFixture<Alert>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Alert, TestHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(Alert);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Vérifier que le type par défaut est informatif.
  it('should use info as the default alert type', () => {
    expect(component.type()).toBe('info');
  });

  // Vérifier la classe CSS et l'icône de l'alerte informative.
  it('should display the information style and icon', () => {
    // Arrange
    const element: HTMLElement = fixture.nativeElement;

    // Act
    fixture.componentRef.setInput('type', 'info');
    fixture.detectChanges();

    // Assert
    expect(element.querySelector('.alert-info')).not.toBeNull();
    expect(element.querySelector('svg[lucideInfo]')).not.toBeNull();
    expect(element.querySelector('.alert-error')).toBeNull();
  });

  // Vérifier la classe CSS et l'icône de l'alerte d'erreur.
  it('should display the error style and icon', () => {
    // Arrange
    const element: HTMLElement = fixture.nativeElement;

    // Act
    fixture.componentRef.setInput('type', 'error');
    fixture.detectChanges();

    // Assert
    expect(element.querySelector('.alert-error')).not.toBeNull();
    expect(element.querySelector('svg[lucideCircleExclamationPoint]')).not.toBeNull();
    expect(element.querySelector('.alert-info')).toBeNull();
    expect(element.querySelector('svg[lucideInfo]')).toBeNull();
  });

  // Vérifier que le message fourni par le parent est affiché.
  it('should display the projected content', () => {
    // Arrange
    const hostFixture = TestBed.createComponent(TestHostComponent);

    // Act
    hostFixture.detectChanges();

    // Assert
    const element: HTMLElement = hostFixture.nativeElement;
    const message = element.querySelector('.alert span');

    expect(message?.textContent?.trim()).toBe('Aucun module accessible.');
  });
});
