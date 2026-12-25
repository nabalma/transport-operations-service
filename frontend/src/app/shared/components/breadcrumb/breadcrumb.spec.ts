import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';

import { Breadcrumb } from './breadcrumb';
import { AuthService } from '@app/core/auth/auth.service';
import { createAuthServiceMock } from '@app/testing/mocks/auth-service.mock';
import type { CurrentUser } from '@app/api/orval/models';

import { createFakeUser } from '@app/testing/fixtures/user.fixture';

// Créer une page temporaire pour tester la navigation.
@Component({
  template: '',
})
class TestPageComponent {}

describe('Breadcrumb', () => {
  let component: Breadcrumb;
  let fixture: ComponentFixture<Breadcrumb>;
  let element: HTMLElement;
  let router: Router;
  let translate: TranslateService;
  let fakeAuthService: ReturnType<typeof createAuthServiceMock>;

  // Simuler un utilisateur disposant de plusieurs modules.
  const fakeUser = createFakeUser({
    id: 3,
    username: 'operations_manager',
    groups: ['Operations Manager'],
    modules: ['fleet', 'trips'],
  });

  // Modifier les modules accessibles à l'utilisateur.
  function setModules(modules: CurrentUser['modules']): void {
    fakeAuthService.user.set({
      ...fakeUser,
      modules,
    });

    fixture.detectChanges();
  }

  // Simuler la navigation vers une page.
  async function navigateTo(url: string): Promise<void> {
    await router.navigateByUrl(url);
    fixture.detectChanges();
  }

  // Récupérer les éléments du fil d'Ariane.
  function getItems(): HTMLLIElement[] {
    return Array.from(element.querySelectorAll('li'));
  }

  beforeEach(async () => {
    fakeAuthService = createAuthServiceMock(fakeUser);

    await TestBed.configureTestingModule({
      imports: [Breadcrumb],
      providers: [
        provideTranslateService(),
        { provide: AuthService, useValue: fakeAuthService },
        provideRouter([
          { path: 'workspace', component: TestPageComponent },
          { path: 'fleet', component: TestPageComponent },
          { path: 'trips', component: TestPageComponent },
          { path: 'no-access', component: TestPageComponent },
        ]),
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    translate = TestBed.inject(TranslateService);

    // Fournir les traductions françaises.
    translate.setTranslation('fr', {
      breadcrumb: {
        workspace: 'Espace de travail',
      },
      modules: {
        fleet: 'Flotte',
        trips: 'Trajets',
      },
    });

    // Fournir les traductions anglaises.
    translate.setTranslation('en', {
      breadcrumb: {
        workspace: 'Workspace',
      },
      modules: {
        fleet: 'Fleet',
        trips: 'Trips',
      },
    });

    await firstValueFrom(translate.use('fr'));
    await router.navigateByUrl('/workspace');

    fixture = TestBed.createComponent(Breadcrumb);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    fixture.detectChanges();
  });

  // 1. Vérifier la création du composant.
  it('should create the breadcrumb', () => {
    expect(component).toBeTruthy();
  });

  // 2. Masquer le fil d'Ariane pour un utilisateur déconnecté.
  it('should hide the breadcrumb when the user is not authenticated', () => {
    fakeAuthService.user.set(null);
    fixture.detectChanges();

    expect(element.querySelector('nav')).toBeNull();
  });

  // 3. Masquer le fil d'Ariane sans module accessible.
  it('should hide the breadcrumb when no modules are available', async () => {
    setModules([]);
    await navigateTo('/no-access');

    expect(element.querySelector('nav')).toBeNull();
  });

  // 4. Afficher uniquement le module pour un utilisateur ayant un seul module.
  it('should display only the module for a single-module user', async () => {
    setModules(['fleet']);
    await navigateTo('/fleet');

    const items = getItems();

    expect(items).toHaveLength(1);
    expect(items[0].textContent).toContain('Flotte');
    expect(element.textContent).not.toContain('Espace de travail');
  });

  // 5. Afficher la racine Workspace pour plusieurs modules.
  it('should display the workspace root for multiple modules', () => {
    const items = getItems();

    expect(items).toHaveLength(1);
    expect(items[0].textContent).toContain('Espace de travail');
  });

  // 6. Afficher la hiérarchie complète du module Flotte.
  it('should display the workspace and the active module', async () => {
    await navigateTo('/fleet');

    const items = getItems();

    expect(items).toHaveLength(2);
    expect(items[0].textContent).toContain('Espace de travail');
    expect(items[1].textContent).toContain('Flotte');
  });

  // 7. Actualiser le fil d'Ariane lors du changement de module.
  it('should update the breadcrumb when navigating between modules', async () => {
    await navigateTo('/fleet');

    expect(element.textContent).toContain('Flotte');

    await navigateTo('/trips');

    expect(element.textContent).toContain('Trajets');
    expect(element.textContent).not.toContain('Flotte');
  });

  // 8. Vérifier le lien permettant de revenir à Workspace.
  it('should provide a link to the workspace', async () => {
    await navigateTo('/fleet');

    const link = element.querySelector<HTMLAnchorElement>('a');

    expect(link).not.toBeNull();
    expect(link?.getAttribute('href')).toBe('/workspace');

    link?.click();
    await fixture.whenStable();

    expect(router.url).toBe('/workspace');
  });

  // 9. Vérifier que le dernier élément n'est pas cliquable.
  it('should render the current page without a link', async () => {
    await navigateTo('/fleet');

    const items = getItems();
    const lastItem = items[items.length - 1];

    expect(lastItem.querySelector('a')).toBeNull();
    expect(lastItem.querySelector('[aria-current="page"]')).not.toBeNull();
    expect(lastItem.textContent).toContain('Flotte');
  });

  // 10. Actualiser les libellés après un changement de langue.
  it('should update breadcrumb labels when the language changes', async () => {
    await navigateTo('/fleet');

    expect(element.textContent).toContain('Espace de travail');
    expect(element.textContent).toContain('Flotte');

    await firstValueFrom(translate.use('en'));
    fixture.detectChanges();

    expect(element.textContent).toContain('Workspace');
    expect(element.textContent).toContain('Fleet');
  });

  // 11. Réagir aux modifications des permissions.
  it('should update the breadcrumb when permissions change', async () => {
    await navigateTo('/fleet');

    expect(getItems()).toHaveLength(2);

    setModules(['fleet']);

    expect(getItems()).toHaveLength(1);
    expect(element.textContent).toContain('Flotte');
    expect(element.textContent).not.toContain('Espace de travail');
  });

  // 12. Ne pas afficher un module non autorisé.
  it('should not display an unauthorized module', async () => {
    setModules(['fleet']);
    await navigateTo('/trips');

    expect(element.textContent).not.toContain('Trajets');
    expect(getItems()).toHaveLength(0);
  });
});
