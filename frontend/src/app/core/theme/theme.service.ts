import { Service, signal } from '@angular/core';
import {
  DEFAULT_THEME,
  SUPPORTED_THEMES,
  THEME_STORAGE_KEY,
  type Theme,
} from '@app/core/constants/themes';

@Service()
export class ThemeService {
  private readonly activeTheme = signal<Theme>(this.getInitialTheme());
  readonly currentTheme = this.activeTheme.asReadonly();

  setTheme(theme: Theme): void {
    this.activeTheme.set(theme);
    this.applyTheme();
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }

  private getInitialTheme(): Theme {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);

    return SUPPORTED_THEMES.find((theme) => theme === savedTheme) ?? DEFAULT_THEME;
  }

  applyTheme(): void {
    document.documentElement.setAttribute('data-theme', this.activeTheme());
  }
}
