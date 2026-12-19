import { TestBed } from '@angular/core/testing';
import { LanguageService } from './language.service';
import { provideTranslateService } from '@ngx-translate/core';
import { DEFAULT_LANGUAGE, LANGUAGE_STORAGE_KEY } from '@app/core/constants/languages';

describe('LanguageService', () => {
  let service: LanguageService;
  let previousLanguage: string | null;

  beforeEach(() => {
    previousLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    localStorage.removeItem(LANGUAGE_STORAGE_KEY);

    TestBed.configureTestingModule({
      providers: [provideTranslateService()],
    });

    service = TestBed.inject(LanguageService);
  });

  afterEach(() => {
    if (previousLanguage === null) {
      localStorage.removeItem(LANGUAGE_STORAGE_KEY);
    } else {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, previousLanguage);
    }
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should use the default language when no preference is saved', () => {
    expect(LanguageService.getInitialLanguage()).toBe(DEFAULT_LANGUAGE);
  });

  it('should restore a supported language', () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'en');

    expect(LanguageService.getInitialLanguage()).toBe('en');
  });

  it('should use the default language when the saved language is invalid', () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'es');

    expect(LanguageService.getInitialLanguage()).toBe(DEFAULT_LANGUAGE);
  });
});
