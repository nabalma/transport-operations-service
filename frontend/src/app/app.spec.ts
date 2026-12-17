import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { AuthService } from '@app/core/auth/auth.service';
import { of } from 'rxjs';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [{ provide: AuthService, useValue: fakeAuthService }],
    }).compileComponents();
  });

  const fakeUser = {
    id: 3,
    username: 'fleet_manager',
    first_name: '',
    last_name: '',
    groups: ['Fleet Manager'],
    modules: ['fleet'],
  };

  const fakeAuthService = {
    getCurrentUser: () => of(fakeUser),
  };

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should display the authenticated username', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Bienvenue, fleet_manager !');
  });
});
