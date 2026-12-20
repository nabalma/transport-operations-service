import { Service, inject, signal } from '@angular/core';
import { AuthService as AuthApiService } from '@app/api/orval/auth';

import type { CurrentUser, Login } from '@app/api/orval/models';
import { switchMap, tap } from 'rxjs';

@Service()
export class AuthService {
  private readonly authApi = inject(AuthApiService);

  // Mémoriser l'utilisateur actuellement connecté.
  private readonly currentUser = signal<CurrentUser | null>(null);

  readonly user = this.currentUser.asReadonly();

  // Récupérer les informations de l'utilisateur connecté.
  getCurrentUser() {
    return this.authApi.authMeRetrieve();
  }

  // Connecter l'utilisateur avec ses identifiants.
  login(credentials: Login) {
    return this.authApi.authCsrfRetrieve().pipe(
      switchMap(() => this.authApi.authLoginCreate(credentials)),
      tap((user) => this.currentUser.set(user)),
    );
  }
}
