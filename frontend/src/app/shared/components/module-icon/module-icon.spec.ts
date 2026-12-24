import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModuleIcon } from './module-icon';

describe('ModuleIcon', () => {
  let component: ModuleIcon;
  let fixture: ComponentFixture<ModuleIcon>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModuleIcon],
    }).compileComponents();

    fixture = TestBed.createComponent(ModuleIcon);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('module', 'fleet');
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the tanker truck icon for the fleet module', () => {
    // Arrange
    fixture.componentRef.setInput('module', 'fleet');

    // Act
    fixture.detectChanges();

    // Assert
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('app-tanker-truck')).not.toBeNull();
  });

  it('should display the route icon for the trips module', () => {
    // Arrange
    fixture.componentRef.setInput('module', 'trips');

    // Act
    fixture.detectChanges();

    // Assert
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('svg[lucideRoute]')).not.toBeNull();
  });

  it('should display the default icon for an unknown module', () => {
    // Arrange
    fixture.componentRef.setInput('module', 'unknown');

    // Act
    fixture.detectChanges();

    // Assert
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('svg[lucideLayoutGrid]')).not.toBeNull();
  });
});
