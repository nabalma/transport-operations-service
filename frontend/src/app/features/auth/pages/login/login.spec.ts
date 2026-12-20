import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Login } from './login';
import { provideTranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { AuthService } from '@app/core/auth/auth.service';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let passwordInput: HTMLInputElement;
  let toggleButton: HTMLButtonElement;
  let usernameInput: HTMLInputElement;
  let submitButton: HTMLButtonElement;

  // Simuler le service d'authentification pendant les tests.
  const fakeAuthService = {
    login: () => of(null),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideTranslateService(), { provide: AuthService, useValue: fakeAuthService }],
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    await fixture.whenStable();
    passwordInput = fixture.nativeElement.querySelector('#password');
    toggleButton = fixture.nativeElement.querySelector('.password-field button');
    usernameInput = fixture.nativeElement.querySelector('#username');
    submitButton = fixture.nativeElement.querySelector('button[type="submit"]');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should hide the password by default', () => {
    expect(passwordInput.type).toBe('password');
  });

  it('should show the password when clicking the eye button', () => {
    toggleButton.click();
    fixture.detectChanges();
    expect(passwordInput.type).toBe('text');
  });

  it('should hide the password after clicking the eye button twice', () => {
    toggleButton.click();
    fixture.detectChanges();
    toggleButton.click();
    fixture.detectChanges();
    expect(passwordInput.type).toBe('password');
  });

  it('should display the logo', () => {
    const logo = fixture.nativeElement.querySelector('app-logo');
    expect(logo).toBeTruthy();
  });

  it('should display the current year in the footer', () => {
    const footer = fixture.nativeElement.querySelector('.login-footer');
    const currentYear = new Date().getFullYear();

    expect(footer.textContent).toContain(currentYear.toString());
  });

  it('should not display validation errors on initial load', () => {
    const errors = fixture.nativeElement.querySelectorAll('.form-error');

    expect(errors.length).toBe(0);
  });

  it('should display an error when leaving the username field empty', () => {
    usernameInput.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    const error = usernameInput.closest('.form-group')?.querySelector('.form-error');

    expect(error).toBeTruthy();
  });

  it('should display an error when leaving the password field empty', () => {
    passwordInput.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    const error = passwordInput.closest('.form-group')?.querySelector('.form-error');

    expect(error).toBeTruthy();
  });

  it('should display both errors when submitting an empty form', () => {
    submitButton.click();
    fixture.detectChanges();

    const errors = fixture.nativeElement.querySelectorAll('.form-error');

    expect(errors.length).toBe(2);
  });

  it('should not display validation errors when both fields are filled', () => {
    usernameInput.value = 'fleet_manager';
    usernameInput.dispatchEvent(new Event('input'));

    passwordInput.value = 'test-password';
    passwordInput.dispatchEvent(new Event('input'));

    fixture.detectChanges();

    submitButton.click();
    fixture.detectChanges();

    const errors = fixture.nativeElement.querySelectorAll('.form-error');

    expect(errors.length).toBe(0);
  });
});
