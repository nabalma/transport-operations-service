import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { By } from '@angular/platform-browser';

import { Sidebar } from './sidebar';
import { ModuleSelector } from '@app/shared/components/module-selector/module-selector';

describe('Sidebar', () => {
  let component: Sidebar;
  let fixture: ComponentFixture<Sidebar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Sidebar],
      providers: [provideTranslateService(), provideHttpClient(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Sidebar);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // Vérifier la création de la barre latérale.
  it('should create the sidebar', () => {
    expect(component).toBeTruthy();
  });

  // Vérifier la présence du sélecteur de modules.
  it('should render the module selector', () => {
    const moduleSelector = fixture.debugElement.query(By.directive(ModuleSelector));

    expect(moduleSelector).not.toBeNull();
  });
});
