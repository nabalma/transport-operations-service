import { Routes } from '@angular/router';
import { authGuard } from '@app/core/guards/auth.guard';
import { protectedAuthRoutes, publicAuthRoutes } from '@app/features/auth/auth.routes';

import { AppLayout } from '@app/shared/layouts/app-layout/app-layout';
import { fleetRoutes } from '@app/features/fleet/fleet.routes';
import { tripsRoutes } from '@app/features/trips/trips.routes';

export const routes: Routes = [
  ...publicAuthRoutes,

  {
    path: '',
    component: AppLayout,
    canActivateChild: [authGuard],
    children: [
      ...protectedAuthRoutes,
      {
        path: 'workspace',
        loadComponent: () =>
          import('@app/features/workspace/pages/workspace/workspace').then(
            (component) => component.Workspace,
          ),
      },
      ...fleetRoutes,
      ...tripsRoutes,
    ],
  },
];
