import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import type { CurrentUser } from '@app/api/orval/models';
import { AuthService } from '@app/core/auth/auth.service';

export function permissionGuard(
  module: keyof CurrentUser['permissions'],
  resource: string,
  action: string,
): CanActivateFn {
  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (authService.user() === null) {
      return router.createUrlTree(['/login']);
    }

    if (authService.hasPermission(module, resource, action)) {
      return true;
    }

    return router.createUrlTree(['/forbidden']);
  };
}
