export const LANGUAGE_STORAGE_KEY = 'language';
export const SUPPORTED_LANGUAGES = ['fr', 'en'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];
export const DEFAULT_LANGUAGE: Language = 'fr';

export function getInitialLanguage(savedLanguage: string | null): Language {
  return SUPPORTED_LANGUAGES.find((language) => language === savedLanguage) ?? DEFAULT_LANGUAGE;
}
