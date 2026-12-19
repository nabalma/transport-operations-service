import { Component, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Component({
  imports: [],
  selector: 'app-language-selector',
  styleUrl: './language-selector.scss',
  templateUrl: './language-selector.html',
})
export class LanguageSelector {
  private readonly translate = inject(TranslateService);
  protected readonly currentLanguage = this.translate.currentLang;

  protected changeLanguage(language: 'fr' | 'en'): void {
    this.translate.use(language);
  }
}
