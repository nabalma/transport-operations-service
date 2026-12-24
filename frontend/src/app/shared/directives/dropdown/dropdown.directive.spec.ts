import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DropdownDirective } from './dropdown.directive';
import { By } from '@angular/platform-browser';

@Component({
  imports: [DropdownDirective],
  template: `
    <div appDropdown #menu="dropdown">
      <button #trigger type="button" (click)="menu.toggle(trigger)">Ouvrir</button>

      @if (menu.isOpen()) {
        <div class="dropdown-content">
          <button type="button" class="inside">Intérieur</button>
        </div>
      }
    </div>

    <button type="button" class="outside">Extérieur</button>
  `,
})
class TestHostComponent {}

describe('DropdownDirective', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let element: HTMLElement;
  let trigger: HTMLButtonElement;
  let outside: HTMLButtonElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    element = fixture.nativeElement;
    trigger = element.querySelector<HTMLButtonElement>('button')!;
    outside = element.querySelector<HTMLButtonElement>('.outside')!;
  });

  // Vérifier que la directive est bien présente sur l'élément.
  it('should create the dropdown directive', () => {
    const dropdown = fixture.debugElement.query(By.directive(DropdownDirective));

    expect(dropdown).not.toBeNull();
  });

  // Vérifier que le menu est fermé par défaut.
  it('should be closed by default', () => {
    expect(element.querySelector('.dropdown-content')).toBeNull();
  });

  // Vérifier que le premier clic ouvre le menu.
  it('should open the dropdown when clicking the trigger', () => {
    // Act
    trigger.click();
    fixture.detectChanges();

    // Assert
    expect(element.querySelector('.dropdown-content')).not.toBeNull();
  });

  // Vérifier qu'un deuxième clic ferme le menu.
  it('should close the dropdown when clicking the trigger twice', () => {
    // Act
    trigger.click();
    fixture.detectChanges();

    trigger.click();
    fixture.detectChanges();

    // Assert
    expect(element.querySelector('.dropdown-content')).toBeNull();
  });

  // Vérifier qu'un clic à l'intérieur ne ferme pas le menu.
  it('should keep the dropdown open when clicking inside', () => {
    // Arrange
    trigger.click();
    fixture.detectChanges();

    const inside = element.querySelector<HTMLButtonElement>('.inside')!;

    // Act
    inside.click();
    fixture.detectChanges();

    // Assert
    expect(element.querySelector('.dropdown-content')).not.toBeNull();
  });

  // Vérifier qu'un clic à l'extérieur ferme le menu.
  it('should close the dropdown when clicking outside', () => {
    // Arrange
    trigger.click();
    fixture.detectChanges();

    // Act
    outside.click();
    fixture.detectChanges();

    // Assert
    expect(element.querySelector('.dropdown-content')).toBeNull();
  });

  // Vérifier que la touche Échap ferme le menu.
  it('should close the dropdown when pressing Escape', () => {
    // Arrange
    trigger.click();
    fixture.detectChanges();

    // Act
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();

    // Assert
    expect(element.querySelector('.dropdown-content')).toBeNull();
  });

  // Vérifier que le focus revient au bouton après Échap.
  it('should restore focus to the trigger after pressing Escape', () => {
    // Arrange
    trigger.click();
    fixture.detectChanges();

    const inside = element.querySelector<HTMLButtonElement>('.inside')!;
    inside.focus();

    // Act
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();

    // Assert
    expect(document.activeElement).toBe(trigger);
  });

  // Vérifier que la méthode close() ferme un menu ouvert.
  it('should close the dropdown when calling close()', () => {
    // Arrange
    trigger.click();
    fixture.detectChanges();

    const directive = fixture.debugElement
      .query(By.directive(DropdownDirective))
      .injector.get(DropdownDirective);

    // Act
    directive.close();
    fixture.detectChanges();

    // Assert
    expect(element.querySelector('.dropdown-content')).toBeNull();
  });
});
