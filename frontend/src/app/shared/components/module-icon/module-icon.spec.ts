import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModuleIcon } from './module-icon';
import { By } from '@angular/platform-browser';
import { LucideDynamicIcon } from '@lucide/angular';
import { MODULE_ICONS, DEFAULT_MODULE_ICON } from '@app/core/constants/modules';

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

  // Vérifier l'affichage du camion-citerne personnalisé.
  it('should display the tanker truck for the fleet module', () => {
    fixture.componentRef.setInput('module', 'fleet');
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('app-tanker-truck')).not.toBeNull();
  });

  // Vérifier les icônes Lucide des différents modules.
  it.each([
    ['trips', MODULE_ICONS.trips],
    ['drivers', MODULE_ICONS.drivers],
    ['customers', MODULE_ICONS.customers],
    ['documents', MODULE_ICONS.documents],
    ['finance', MODULE_ICONS.finance],
    ['hsse', MODULE_ICONS.hsse],
    ['compliance', MODULE_ICONS.compliance],
    ['audit', MODULE_ICONS.audit],
    ['organization', MODULE_ICONS.organization],
    ['accounts', MODULE_ICONS.accounts],
    ['unknown', DEFAULT_MODULE_ICON],
  ] as const)('should display the configured icon for the %s module', (module, expectedIcon) => {
    // Arrange
    fixture.componentRef.setInput('module', module);

    // Act
    fixture.detectChanges();

    // Assert
    const icon = fixture.debugElement.query(By.directive(LucideDynamicIcon));

    expect(icon).not.toBeNull();
    expect(icon.injector.get(LucideDynamicIcon).lucideIcon()).toBe(expectedIcon);
  });
});
