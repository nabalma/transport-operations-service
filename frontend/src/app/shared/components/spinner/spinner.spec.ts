import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Spinner } from './spinner';

describe('Spinner', () => {
  let component: Spinner;
  let fixture: ComponentFixture<Spinner>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Spinner],
    }).compileComponents();

    fixture = TestBed.createComponent(Spinner);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Vérifier que le spinner mesure 24 pixels par défaut.
  it('should render the default size of 24 pixels', () => {
    const svg = fixture.nativeElement.querySelector('svg');

    expect(svg.getAttribute('width')).toBe('24');
    expect(svg.getAttribute('height')).toBe('24');
  });

  // Vérifier que le spinner accepte une taille personnalisée.
  it('should render a custom size', () => {
    // Arrange
    fixture.componentRef.setInput('size', 64);

    // Act
    fixture.detectChanges();

    // Assert
    const svg = fixture.nativeElement.querySelector('svg');

    expect(svg.getAttribute('width')).toBe('64');
    expect(svg.getAttribute('height')).toBe('64');
  });
});
