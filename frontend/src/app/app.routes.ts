import { Routes } from '@angular/router';
import { Login } from '@app/features/auth/pages/login/login';
import { NoAccess } from '@app/features/auth/pages/no-access/no-access';
import { ModuleSelection } from '@app/features/home/pages/module-selection/module-selection';
import { FleetDashboard } from '@app/features/fleet/pages/fleet-dashboard/fleet-dashboard';
import { authGuard } from '@app/core/guards/auth.guard';
import { moduleGuard } from '@app/core/guards/module.guard';
import { guestGuard } from '@app/core/guards/guest.guard';

export const routes: Routes = [
  {
    path: 'login',
    component: Login,
    canActivate: [guestGuard],
  },
  {
    path: 'no-access',
    component: NoAccess,
    canActivate: [authGuard],
  },
  {
    path: 'modules',
    component: ModuleSelection,
    canActivate: [authGuard],
  },
  {
    path: 'fleet',
    component: FleetDashboard,
    canActivate: [authGuard, moduleGuard('fleet')],
  },
];
