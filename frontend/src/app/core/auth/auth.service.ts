import { Service, inject } from '@angular/core';
import { AuthService as AuthApiService } from '@app/api/orval/auth';

@Service()
export class AuthService {
  private readonly authApi = inject(AuthApiService);

  // Récupérer les informations de l'utilisateur connecté.
  getCurrentUser() {
    return this.authApi.authMeRetrieve();
  }
}
