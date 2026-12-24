import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, RouterOutlet } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { By } from '@angular/platform-browser';

import { AppLayout } from './app-layout';
import { Header } from '@app/shared/layouts/header/header';
import { Sidebar } from '@app/shared/layouts/sidebar/sidebar';
import { Footer } from '@app/shared/components/footer/footer';
import { AuthService } from '@app/core/auth/auth.service';

import type { CurrentUser } from '@app/api/orval/models';

describe('AppLayout', () => {
  let component: AppLayout;
  let fixture: ComponentFixture<AppLayout>;

  // Simuler un utilisateur connecté.
  const fakeUser: CurrentUser = {
    id: 3,
    username: 'fleet_manager',
    first_name: 'Robert',
    last_name: 'Desmarais',
    groups: ['Fleet Manager'],
    modules: ['fleet'],
  };

  // Simuler le service d'authentification.
  const fakeAuthService = {
    user: signal<CurrentUser | null>(fakeUser),
  };

  // Modifier les modules accessibles à l'utilisateur.
  function setModules(modules: string[]): void {
    fakeAuthService.user.set({
      ...fakeUser,
      modules,
    });

    fixture.detectChanges();
  }

  // Rechercher la barre latérale.
  function getSidebar() {
    return fixture.debugElement.query(By.directive(Sidebar));
  }

  beforeEach(async () => {
    fakeAuthService.user.set(fakeUser);

    await TestBed.configureTestingModule({
      imports: [AppLayout],
      providers: [
        provideTranslateService(),
        provideRouter([]),
        { provide: AuthService, useValue: fakeAuthService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AppLayout);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // 1. Vérifier la création du layout.
  it('should create the application layout', () => {
    expect(component).toBeTruthy();
  });

  // 2. Vérifier la présence du Header.
  it('should render the header', () => {
    expect(fixture.debugElement.query(By.directive(Header))).not.toBeNull();
  });

  // 3. Vérifier la présence du Footer.
  it('should render the footer', () => {
    expect(fixture.debugElement.query(By.directive(Footer))).not.toBeNull();
  });

  // 4. Vérifier la présence de la zone de navigation.
  it('should render the router outlet', () => {
    expect(fixture.debugElement.query(By.directive(RouterOutlet))).not.toBeNull();
  });

  // 5. Masquer la Sidebar sans utilisateur connecté.
  it('should hide the sidebar when the user is not authenticated', () => {
    // Arrange
    fakeAuthService.user.set(null);
    fixture.detectChanges();

    // Assert
    expect(getSidebar()).toBeNull();
  });

  // 6. Masquer la Sidebar sans module accessible.
  it('should hide the sidebar when no modules are available', () => {
    // Arrange
    setModules([]);

    // Assert
    expect(getSidebar()).toBeNull();
  });

  // 7. Afficher la Sidebar avec un seul module.
  it('should display the sidebar when one module is available', () => {
    // Arrange
    setModules(['fleet']);

    // Assert
    expect(getSidebar()).not.toBeNull();
  });

  // 8. Afficher la Sidebar avec plusieurs modules.
  it('should display the sidebar when multiple modules are available', () => {
    // Arrange
    setModules(['fleet', 'trips']);

    // Assert
    expect(getSidebar()).not.toBeNull();
  });

  // 9. Réagir aux changements de permissions.
  it('should update sidebar visibility when permissions change', () => {
    // Arrange
    setModules([]);
    expect(getSidebar()).toBeNull();

    // Act
    setModules(['fleet']);

    // Assert
    expect(getSidebar()).not.toBeNull();

    // Act
    setModules([]);

    // Assert
    expect(getSidebar()).toBeNull();
  });
});
