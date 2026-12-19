import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LanguageSelector } from './language-selector';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { LANGUAGE_STORAGE_KEY, SUPPORTED_LANGUAGES } from '@app/core/constants/languages';

describe('LanguageSelector', () => {
  let component: LanguageSelector;
  let fixture: ComponentFixture<LanguageSelector>;
  let translate: TranslateService;
  let buttons: HTMLButtonElement[];
  let previousLanguage: string | null;

  beforeEach(async () => {
    previousLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    localStorage.removeItem(LANGUAGE_STORAGE_KEY);

    await TestBed.configureTestingModule({
      imports: [LanguageSelector],
      providers: [provideTranslateService({ lang: 'fr' })],
    }).compileComponents();

    fixture = TestBed.createComponent(LanguageSelector);
    component = fixture.componentInstance;
    translate = TestBed.inject(TranslateService);

    await fixture.whenStable();

    buttons = Array.from(fixture.nativeElement.querySelectorAll('button'));
  });

  afterEach(() => {
    if (previousLanguage === null) {
      localStorage.removeItem(LANGUAGE_STORAGE_KEY);
    } else {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, previousLanguage);
    }
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display all supported languages', () => {
    const displayedLanguages = buttons.map((button) => button.textContent.trim());

    expect(displayedLanguages).toEqual(
      SUPPORTED_LANGUAGES.map((language) => language.toUpperCase()),
    );
  });

  it('should switch to English when clicking EN', async () => {
    const englishButton = buttons.find((button) => button.textContent.trim() === 'EN')!;

    englishButton.click();
    await fixture.whenStable();

    expect(translate.currentLang()).toBe('en');
    expect(englishButton.classList.contains('active')).toBe(true);
  });

  it('should save the selected language in local storage', () => {
    const englishButton = buttons.find((button) => button.textContent.trim() === 'EN')!;

    englishButton.click();

    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('en');
  });
});
