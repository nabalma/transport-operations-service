import { Component } from '@angular/core';
import { createAuthServiceMock } from '@app/testing/mocks/auth-service.mock';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';

import { ModuleSelector } from './module-selector';
import { AuthService } from '@app/core/auth/auth.service';
import type { CurrentUser } from '@app/api/orval/models';
import { createFakeUser } from '@app/testing/fixtures/user.fixture';

// Créer une page temporaire pour tester la navigation.
@Component({
  template: '',
})
class TestPageComponent {}

describe('ModuleSelector', () => {
  let component: ModuleSelector;
  let fixture: ComponentFixture<ModuleSelector>;
  let element: HTMLElement;
  let router: Router;
  let translate: TranslateService;

  // Simuler un utilisateur connecté.
  const fakeUser = createFakeUser({
    id: 3,
    username: 'operations_manager',
    groups: ['Operations Manager'],
    modules: ['fleet', 'trips'],
  });

  // Simuler le service d'authentification.
  let fakeAuthService: ReturnType<typeof createAuthServiceMock>;

  // Modifier les modules accessibles à l'utilisateur.
  function setModules(modules: CurrentUser['modules']): void {
    fakeAuthService.user.set({
      ...fakeUser,
      modules,
    });

    fixture.detectChanges();
  }

  // Récupérer le bouton du sélecteur.
  function getTrigger(): HTMLButtonElement {
    return element.querySelector<HTMLButtonElement>('button.module-item')!;
  }

  // Ouvrir la liste déroulante.
  function openMenu(): void {
    getTrigger().click();
    fixture.detectChanges();
  }

  // Récupérer les options disponibles.
  function getOptions(): HTMLButtonElement[] {
    return Array.from(element.querySelectorAll<HTMLButtonElement>('.module-option'));
  }

  beforeEach(async () => {
    // Réinitialiser l'utilisateur avant chaque test.
    fakeAuthService = createAuthServiceMock(fakeUser);

    await TestBed.configureTestingModule({
      imports: [ModuleSelector],
      providers: [
        provideTranslateService(),
        { provide: AuthService, useValue: fakeAuthService },
        provideRouter([
          { path: 'workspace', component: TestPageComponent },
          { path: 'fleet', component: TestPageComponent },
          { path: 'trips', component: TestPageComponent },
        ]),
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    translate = TestBed.inject(TranslateService);

    // Fournir les traductions françaises.
    translate.setTranslation('fr', {
      modules: {
        activeModule: 'Module actif',
        selectModule: 'Choisir un module',
        fleet: 'Flotte',
        trips: 'Trajets',
      },
    });

    // Fournir les traductions anglaises.
    translate.setTranslation('en', {
      modules: {
        activeModule: 'Active module',
        selectModule: 'Select a module',
        fleet: 'Fleet',
        trips: 'Trips',
      },
    });

    await firstValueFrom(translate.use('fr'));
    await router.navigateByUrl('/workspace');

    fixture = TestBed.createComponent(ModuleSelector);
    component = fixture.componentInstance;
    element = fixture.nativeElement;

    fixture.detectChanges();
  });

  // 1. Vérifier la création du composant.
  it('should create the module selector', () => {
    expect(component).toBeTruthy();
  });

  // 2. Vérifier qu'aucun module n'est affiché sans permission.
  it('should not display a module when no modules are available', () => {
    // Arrange
    setModules([]);

    // Assert
    expect(element.querySelector('.module-item')).toBeNull();
    expect(element.querySelector('.module-dropdown')).toBeNull();
  });

  // 3. Vérifier l'affichage d'un module unique.
  it('should display the module name when only one module is available', () => {
    // Arrange
    setModules(['fleet']);

    // Assert
    const moduleItem = element.querySelector('.module-item');

    expect(moduleItem?.textContent).toContain('Flotte');
    expect(element.querySelector('app-tanker-truck')).not.toBeNull();
  });

  // 4. Vérifier que le module unique n'est pas déroulant.
  it('should not display a dropdown trigger for a single module', () => {
    // Arrange
    setModules(['fleet']);

    // Assert
    expect(element.querySelector('button.module-item')).toBeNull();
    expect(element.querySelector('.chevron')).toBeNull();
  });

  // 5. Vérifier la présence du sélecteur avec plusieurs modules.
  it('should display a dropdown trigger for multiple modules', () => {
    // Assert
    expect(getTrigger()).not.toBeNull();
    expect(element.querySelector('.chevron')).not.toBeNull();
    expect(getTrigger().textContent).toContain('Choisir un module');
    expect(getTrigger().getAttribute('aria-expanded')).toBe('false');
  });

  // 6. Vérifier la liste des modules accessibles.
  it('should display all accessible modules when opened', () => {
    // Act
    openMenu();

    // Assert
    const options = getOptions();

    expect(options).toHaveLength(2);
    expect(options[0].textContent).toContain('Flotte');
    expect(options[1].textContent).toContain('Trajets');
  });

  // 7. Vérifier l'identification du module actif.
  it('should display the active module based on the current route', async () => {
    // Act
    await router.navigateByUrl('/fleet');
    fixture.detectChanges();

    // Assert
    expect(getTrigger().textContent).toContain('Flotte');
  });

  // 8. Vérifier la navigation vers le module sélectionné.
  it('should navigate to the selected module', async () => {
    // Arrange
    openMenu();

    const tripsOption = getOptions()[1];

    // Act
    tripsOption.click();
    await fixture.whenStable();
    fixture.detectChanges();

    // Assert
    expect(router.url).toBe('/trips');
    expect(getTrigger().textContent).toContain('Trajets');
  });

  // 9. Vérifier la fermeture du menu après la sélection.
  it('should close the dropdown after selecting a module', async () => {
    // Arrange
    openMenu();

    expect(element.querySelector('.module-dropdown')).not.toBeNull();

    // Act
    getOptions()[0].click();
    await fixture.whenStable();
    fixture.detectChanges();

    // Assert
    expect(element.querySelector('.module-dropdown')).toBeNull();
    expect(getTrigger().getAttribute('aria-expanded')).toBe('false');
  });

  // 10. Vérifier la mise à jour des permissions de l'utilisateur.
  it('should update the selector when user permissions change', () => {
    // Arrange
    expect(getTrigger()).not.toBeNull();

    // Act
    setModules(['fleet']);

    // Assert
    expect(element.querySelector('button.module-item')).toBeNull();
    expect(element.querySelector('.module-item')?.textContent).toContain('Flotte');
  });

  // 11. Vérifier le changement de langue.
  it('should update module labels when the language changes', async () => {
    // Arrange
    openMenu();

    expect(getOptions()[0].textContent).toContain('Flotte');

    // Act
    await firstValueFrom(translate.use('en'));
    fixture.detectChanges();

    // Assert
    expect(getTrigger().textContent).toContain('Select a module');
    expect(getOptions()[0].textContent).toContain('Fleet');
    expect(getOptions()[1].textContent).toContain('Trips');
  });

  // 12. Vérifier l'identification du module malgré les paramètres de l'URL.
  it('should identify the active module when the URL contains query parameters', async () => {
    // Act
    await router.navigateByUrl('/fleet?status=active');
    fixture.detectChanges();

    // Assert
    expect(getTrigger().textContent).toContain('Flotte');
  });
});
