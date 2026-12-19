import { Component, inject } from '@angular/core';
import { LanguageService } from '@app/core/language/language.service';
import { SUPPORTED_LANGUAGES, type Language } from '@app/core/constants/languages';

@Component({
  imports: [],
  selector: 'app-language-selector',
  styleUrl: './language-selector.scss',
  templateUrl: './language-selector.html',
})
export class LanguageSelector {
  private readonly languageService = inject(LanguageService);

  protected readonly currentLanguage = this.languageService.currentLanguage;
  protected readonly languages = SUPPORTED_LANGUAGES;

  protected changeLanguage(language: Language): void {
    this.languageService.setLanguage(language);
  }
}
