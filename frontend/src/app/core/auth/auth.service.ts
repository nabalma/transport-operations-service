import { Service, inject, signal, computed } from '@angular/core';
import { AuthService as AuthApiService } from '@app/api/orval/auth';

import type { CurrentUser, Login } from '@app/api/orval/models';
import { catchError, switchMap, tap, throwError, of } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { HTTP_ERRORS } from '@app/core/constants/http-errors';

@Service()
export class AuthService {
  private readonly authApi = inject(AuthApiService);

  // Mémoriser l'utilisateur actuellement connecté.
  private readonly currentUser = signal<CurrentUser | null>(null);

  readonly user = this.currentUser.asReadonly();

  // Récupérer les modules accessibles à l'utilisateur.
  readonly modules = computed(() => this.user()?.modules ?? []);

  // Récupérer les menus accessibles à l'utilisateur.
  readonly menus = computed<CurrentUser['menus']>(() => this.user()?.menus ?? {});

  // Récupérer les permissions accessibles à l'utilisateur.
  readonly permissions = computed<CurrentUser['permissions']>(() => this.user()?.permissions ?? {});

  // Vérifier si l'utilisateur peut exécuter une action sur une ressource.
  hasPermission(
    module: keyof CurrentUser['permissions'],
    resource: string,
    action: string,
  ): boolean {
    const modulePermissions = this.permissions()[module];

    if (!modulePermissions) {
      return false;
    }

    return Object.values(modulePermissions).some(
      (permission) => permission.resource === resource && permission.actions.includes(action),
    );
  }

  // Vérifier si l'utilisateur possède plusieurs modules.
  readonly hasMultipleModules = computed(() => this.modules().length > 1);

  // Récupérer les informations de l'utilisateur connecté.
  getCurrentUser() {
    return this.authApi.authMeRetrieve();
  }

  // Actualiser les informations de l'utilisateur connecté.
  refreshCurrentUser() {
    return this.getCurrentUser().pipe(tap((user) => this.currentUser.set(user)));
  }

  // Restaurer les informations de l'utilisateur au démarrage.
  restoreSession() {
    return this.refreshCurrentUser().pipe(catchError(() => of(null)));
  }
  // Connecter l'utilisateur avec ses identifiants.
  login(credentials: Login) {
    return this.authApi.authCsrfRetrieve().pipe(
      switchMap(() => this.authApi.authLoginCreate(credentials)),
      tap((user) => this.currentUser.set(user)),
      catchError((error: unknown) => {
        if (
          error instanceof HttpErrorResponse &&
          error.status === 400 &&
          error.error?.code === HTTP_ERRORS.INVALID_CREDENTIALS
        ) {
          return throwError(() => ({
            code: HTTP_ERRORS.INVALID_CREDENTIALS,
            originalError: error,
          }));
        }
        return throwError(() => error);
      }),
    );
  }

  // Déconnecter l'utilisateur.
  logout() {
    return this.authApi.authLogoutCreate().pipe(tap(() => this.currentUser.set(null)));
  }
}
