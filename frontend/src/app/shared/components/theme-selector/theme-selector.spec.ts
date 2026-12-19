import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { ThemeSelector } from './theme-selector';
import { ThemeService } from '@app/core/theme/theme.service';
import { THEME_STORAGE_KEY } from '@app/core/constants/themes';

describe('ThemeSelector', () => {
  let component: ThemeSelector;
  let fixture: ComponentFixture<ThemeSelector>;
  let themeService: ThemeService;
  let button: HTMLButtonElement;
  let previousTheme: string | null;
  let previousAttribute: string | null;

  beforeEach(async () => {
    previousTheme = localStorage.getItem(THEME_STORAGE_KEY);
    previousAttribute = document.documentElement.getAttribute('data-theme');

    localStorage.setItem(THEME_STORAGE_KEY, 'light');

    await TestBed.configureTestingModule({
      imports: [ThemeSelector],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(ThemeSelector);
    component = fixture.componentInstance;
    themeService = TestBed.inject(ThemeService);

    await fixture.whenStable();

    button = fixture.nativeElement.querySelector('.theme-toggle');
  });

  afterEach(() => {
    if (previousTheme === null) {
      localStorage.removeItem(THEME_STORAGE_KEY);
    } else {
      localStorage.setItem(THEME_STORAGE_KEY, previousTheme);
    }

    if (previousAttribute === null) {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', previousAttribute);
    }
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the moon icon in light mode', () => {
    expect(button.querySelector('svg[lucideMoon]')).toBeTruthy();
  });

  it('should switch to dark mode and display the sun icon', () => {
    button.click();
    fixture.detectChanges();

    expect(themeService.currentTheme()).toBe('dark');
    expect(button.querySelector('svg[lucideSun]')).toBeTruthy();
  });

  it('should return to light mode after clicking twice', () => {
    button.click();
    fixture.detectChanges();

    button.click();
    fixture.detectChanges();

    expect(themeService.currentTheme()).toBe('light');
    expect(button.querySelector('svg[lucideMoon]')).toBeTruthy();
  });
});
