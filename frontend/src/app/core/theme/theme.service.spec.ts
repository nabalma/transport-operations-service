import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';
import { DEFAULT_THEME, THEME_STORAGE_KEY } from '@app/core/constants/themes';

describe('ThemeService', () => {
  let previousTheme: string | null;
  let previousAttribute: string | null;

  beforeEach(() => {
    previousTheme = localStorage.getItem(THEME_STORAGE_KEY);
    previousAttribute = document.documentElement.getAttribute('data-theme');

    localStorage.removeItem(THEME_STORAGE_KEY);
    document.documentElement.removeAttribute('data-theme');

    TestBed.configureTestingModule({});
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

  it('should use the default theme when no preference is saved', () => {
    const service = TestBed.inject(ThemeService);

    expect(service.currentTheme()).toBe(DEFAULT_THEME);
  });

  it('should restore the saved theme', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');

    const service = TestBed.inject(ThemeService);

    expect(service.currentTheme()).toBe('dark');
  });

  it('should use the default theme when the saved theme is invalid', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'blue');

    const service = TestBed.inject(ThemeService);

    expect(service.currentTheme()).toBe(DEFAULT_THEME);
  });

  it('should apply the selected theme to the document', () => {
    const service = TestBed.inject(ThemeService);

    service.setTheme('dark');

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('should save the selected theme in local storage', () => {
    const service = TestBed.inject(ThemeService);

    service.setTheme('dark');

    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });
});
