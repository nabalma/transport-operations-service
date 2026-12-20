import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideAppInitializer,
  inject,
} from '@angular/core';

import { ThemeService } from '@app/core/theme/theme.service';

import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

import { provideHttpClient, withXsrfConfiguration } from '@angular/common/http';

import { provideTranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';

import { DEFAULT_LANGUAGE } from '@app/core/constants/languages';
import { LanguageService } from '@app/core/language/language.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),

    provideHttpClient(
      withXsrfConfiguration({
        cookieName: 'csrftoken',
        headerName: 'X-CSRFToken',
      }),
    ),

    provideAppInitializer(() => {
      const themeService = inject(ThemeService);
      themeService.applyTheme();
    }),

    provideTranslateService({
      lang: LanguageService.getInitialLanguage(),
      fallbackLang: DEFAULT_LANGUAGE,
      loader: provideTranslateHttpLoader({
        prefix: '/i18n/',
        suffix: '.json',
      }),
    }),
  ],
};
