import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideAppInitializer,
  inject,
} from '@angular/core';

import { ThemeService } from '@app/core/theme/theme.service';

import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

import { provideHttpClient, withXsrfConfiguration, withInterceptors } from '@angular/common/http';

import { provideTranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';

import { DEFAULT_LANGUAGE } from '@app/core/constants/languages';
import { LanguageService } from '@app/core/language/language.service';

import { httpErrorInterceptor } from '@app/core/interceptors/http-error-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),

    provideHttpClient(
      withInterceptors([httpErrorInterceptor]),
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
