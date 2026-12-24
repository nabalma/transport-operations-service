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

  it.each([
    ['fleet', 'app-tanker-truck'],
    ['trips', 'svg[lucideRoute]'],
    ['drivers', 'svg[lucideIdCard]'],
    ['customers', 'svg[lucideUsers]'],
    ['documents', 'svg[lucideFolderOpen]'],
    ['finance', 'svg[lucideWallet]'],
    ['hsse', 'svg[lucideHardHat]'],
    ['compliance', 'svg[lucideShieldCheck]'],
    ['audit', 'svg[lucideFileSearch]'],
    ['organization', 'svg[lucideNetwork]'],
    ['accounts', 'svg[lucideUserRoundCog]'],
    ['unknown', 'svg[lucideLayoutGrid]'],
  ])('should display the correct icon for the %s module', (module, selector) => {
    // Arrange
    fixture.componentRef.setInput('module', module);

    // Act
    fixture.detectChanges();

    // Assert
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector(selector)).not.toBeNull();
  });
});
