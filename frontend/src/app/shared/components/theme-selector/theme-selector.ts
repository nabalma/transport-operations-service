import { Component, inject } from '@angular/core';
import { LucideSun, LucideMoon } from '@lucide/angular';
import { ThemeService } from '@app/core/theme/theme.service';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  imports: [LucideSun, LucideMoon, TranslatePipe],
  selector: 'app-theme-selector',
  styleUrl: './theme-selector.scss',
  templateUrl: './theme-selector.html',
})
export class ThemeSelector {
  private readonly themeService = inject(ThemeService);
  protected readonly currentTheme = this.themeService.currentTheme;

  protected toggleTheme(): void {
    const nextTheme = this.currentTheme() === 'light' ? 'dark' : 'light';

    this.themeService.setTheme(nextTheme);
  }
}
