import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Login } from './login';
import { provideTranslateService } from '@ngx-translate/core';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let passwordInput: HTMLInputElement;
  let toggleButton: HTMLButtonElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    await fixture.whenStable();
    passwordInput = fixture.nativeElement.querySelector('#password');
    toggleButton = fixture.nativeElement.querySelector('.password-field button');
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
});
