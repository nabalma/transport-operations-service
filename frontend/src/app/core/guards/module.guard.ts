import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '@app/core/auth/auth.service';
import { getHomeRoute } from '@app/core/utils/home-route';
import type { ModulesEnum } from '@app/api/orval/models';

export function moduleGuard(moduleName: ModulesEnum): CanActivateFn {
  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const user = authService.user();
    if (user === null) {
      return router.createUrlTree(['/login']);
    }

    if (user.modules.includes(moduleName)) {
      return true;
    }

    return router.createUrlTree([getHomeRoute(user.modules)]);
  };
}
