import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '@app/core/auth/auth.service';
import { getHomeRoute } from '@app/core/utils/home-route';

export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const user = authService.user();
  if (user === null) {
    return true;
  }

  return router.createUrlTree([getHomeRoute(user.modules)]);
};
