import { Component, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import {
  LANGUAGE_STORAGE_KEY,
  SUPPORTED_LANGUAGES,
  type Language,
} from '@app/core/constants/languages';

@Component({
  imports: [],
  selector: 'app-language-selector',
  styleUrl: './language-selector.scss',
  templateUrl: './language-selector.html',
})
export class LanguageSelector {
  private readonly translate = inject(TranslateService);
  protected readonly currentLanguage = this.translate.currentLang;
  protected readonly languages = SUPPORTED_LANGUAGES;

  protected changeLanguage(language: Language): void {
    this.translate.use(language);
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  }
}
