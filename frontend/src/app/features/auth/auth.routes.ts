import { Routes } from '@angular/router';

import { guestGuard } from '@app/core/guards/guest.guard';
import { Login } from '@app/features/auth/pages/login/login';
import { NoAccess } from '@app/features/auth/pages/no-access/no-access';

export const publicAuthRoutes: Routes = [
  {
    path: 'login',
    component: Login,
    canActivate: [guestGuard],
  },
];

export const protectedAuthRoutes: Routes = [
  {
    path: 'no-access',
    component: NoAccess,
  },
  {
    path: 'forbidden',
    loadComponent: () =>
      import('@app/features/auth/pages/forbidden/forbidden').then(
        (component) => component.Forbidden,
      ),
  },
];
