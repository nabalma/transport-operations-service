import { Routes } from '@angular/router';

import { moduleGuard } from '@app/core/guards/module.guard';

export const tripsRoutes: Routes = [
  {
    path: 'trips',
    loadComponent: () =>
      import('@app/features/trips/pages/trips-dashboard/trips-dashboard').then(
        (component) => component.TripsDashboard,
      ),
    canActivate: [moduleGuard('trips')],
    children: [
      {
        path: 'list',
        loadComponent: () =>
          import('@app/features/trips/pages/trips-list/trips-list').then(
            (component) => component.TripsList,
          ),
      },
    ],
  },
];
