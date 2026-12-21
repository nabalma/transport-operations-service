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

import { AuthService } from '@app/core/auth/auth.service';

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

    // Pour le theme
    provideAppInitializer(() => {
      const themeService = inject(ThemeService);
      themeService.applyTheme();
    }),

    // Restaurer la session utilisateur au démarrage de l'application.
    provideAppInitializer(() => {
      const authService = inject(AuthService);
      return authService.restoreSession();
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
