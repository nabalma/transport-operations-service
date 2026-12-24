import { Routes } from '@angular/router';
import { Login } from '@app/features/auth/pages/login/login';
import { NoAccess } from '@app/features/auth/pages/no-access/no-access';
import { Workspace } from '@app/features/workspace/pages/workspace/workspace';
import { FleetDashboard } from '@app/features/fleet/pages/fleet-dashboard/fleet-dashboard';
import { authGuard } from '@app/core/guards/auth.guard';
import { moduleGuard } from '@app/core/guards/module.guard';
import { guestGuard } from '@app/core/guards/guest.guard';
import { AppLayout } from '@app/shared/layouts/app-layout/app-layout';
import { TripsDashboard } from '@app/features/trips/pages/trips-dashboard/trips-dashboard';

export const routes: Routes = [
  {
    path: 'login',
    component: Login,
    canActivate: [guestGuard],
  },
  {
    path: '',
    component: AppLayout,
    canActivateChild: [authGuard],
    children: [
      {
        path: 'no-access',
        component: NoAccess,
      },
      {
        path: 'workspace',
        component: Workspace,
      },
      {
        path: 'fleet',
        component: FleetDashboard,
        canActivate: [moduleGuard('fleet')],
      },
      {
        path: 'trips',
        component: TripsDashboard,
        canActivate: [moduleGuard('trips')],
      },
    ],
  },
];
