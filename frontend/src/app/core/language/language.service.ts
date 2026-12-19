import { Service, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import {
  LANGUAGE_STORAGE_KEY,
  DEFAULT_LANGUAGE,
  SUPPORTED_LANGUAGES,
  type Language,
} from '@app/core/constants/languages';

@Service()
export class LanguageService {
  private readonly translate = inject(TranslateService);
  readonly currentLanguage = this.translate.currentLang;

  setLanguage(language: Language): void {
    this.translate.use(language);
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  }

  static getInitialLanguage(): Language {
    const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);

    return SUPPORTED_LANGUAGES.find((language) => language === savedLanguage) ?? DEFAULT_LANGUAGE;
  }
}
