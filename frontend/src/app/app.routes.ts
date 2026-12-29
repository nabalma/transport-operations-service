import { Routes } from '@angular/router';
import { Login } from '@app/features/auth/pages/login/login';
import { NoAccess } from '@app/features/auth/pages/no-access/no-access';
import { authGuard } from '@app/core/guards/auth.guard';
import { moduleGuard } from '@app/core/guards/module.guard';
import { guestGuard } from '@app/core/guards/guest.guard';
import { AppLayout } from '@app/shared/layouts/app-layout/app-layout';
import { permissionGuard } from '@app/core/guards/permission-guard';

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
        path: 'forbidden',
        loadComponent: () =>
          import('@app/features/auth/pages/forbidden/forbidden').then(
            (component) => component.Forbidden,
          ),
      },
      {
        path: 'workspace',
        loadComponent: () =>
          import('@app/features/workspace/pages/workspace/workspace').then(
            (component) => component.Workspace,
          ),
      },
      {
        path: 'fleet',
        loadComponent: () =>
          import('@app/features/fleet/pages/fleet-dashboard/fleet-dashboard').then(
            (component) => component.FleetDashboard,
          ),
        canActivate: [moduleGuard('fleet')],
        children: [
          {
            path: 'vehicles/list',
            loadComponent: () =>
              import('@app/features/fleet/pages/vehicles/vehicle-list/vehicle-list').then(
                (component) => component.VehicleList,
              ),
          },
          {
            path: 'vehicles/documents',
            loadComponent: () =>
              import('@app/features/fleet/pages/vehicles/vehicle-documents/vehicle-documents').then(
                (component) => component.VehicleDocuments,
              ),
          },
          {
            path: 'maintenance',
            loadComponent: () =>
              import('@app/features/fleet/pages/maintenance/maintenance-layout/maintenance-layout').then(
                (component) => component.MaintenanceLayout,
              ),
            children: [
              {
                path: 'preventive',
                loadComponent: () =>
                  import('@app/features/fleet/pages/maintenance/preventive/preventive').then(
                    (component) => component.Preventive,
                  ),
              },
              {
                path: 'corrective',
                loadComponent: () =>
                  import('@app/features/fleet/pages/maintenance/corrective/corrective').then(
                    (component) => component.Corrective,
                  ),
              },
              {
                path: 'history',
                loadComponent: () =>
                  import('@app/features/fleet/pages/maintenance/history/history').then(
                    (component) => component.History,
                  ),
              },
            ],
          },
          {
            path: 'carriers',
            loadComponent: () =>
              import('@app/features/fleet/pages/carriers/carriers/carriers').then(
                (component) => component.Carriers,
              ),
          },
          {
            path: 'carriers/new',
            loadComponent: () =>
              import('@app/features/fleet/pages/carriers/carrier-create/carrier-create').then(
                (component) => component.CarrierCreate,
              ),
            canActivate: [permissionGuard('fleet', 'fleet.carriers', 'create')],
          },
          {
            path: 'carriers/:id/vehicles',
            loadComponent: () =>
              import('@app/features/fleet/pages/carriers/carrier-vehicles/carrier-vehicles').then(
                (component) => component.CarrierVehicles,
              ),
            canActivate: [permissionGuard('fleet', 'fleet.vehicles', 'list')],
          },
          {
            path: 'carriers/:id',
            loadComponent: () =>
              import('@app/features/fleet/pages/carriers/carrier-detail/carrier-detail').then(
                (component) => component.CarrierDetail,
              ),
            canActivate: [permissionGuard('fleet', 'fleet.carriers', 'retrieve')],
          },
          {
            path: 'memberships',
            loadComponent: () =>
              import('@app/features/fleet/pages/memberships/memberships/memberships').then(
                (component) => component.Memberships,
              ),
          },
          {
            path: 'inspections',
            loadComponent: () =>
              import('@app/features/fleet/pages/inspections/inspections/inspections').then(
                (component) => component.Inspections,
              ),
          },
          {
            path: 'defects',
            loadComponent: () =>
              import('@app/features/fleet/pages/defects/defects/defects').then(
                (component) => component.Defects,
              ),
          },
          {
            path: 'downtimes',
            loadComponent: () =>
              import('@app/features/fleet/pages/downtimes/downtimes/downtimes').then(
                (component) => component.Downtimes,
              ),
          },
          {
            path: 'availability',
            loadComponent: () =>
              import('@app/features/fleet/pages/availability/availability/availability').then(
                (component) => component.Availability,
              ),
          },
          {
            path: 'settings',
            loadComponent: () =>
              import('@app/features/fleet/pages/settings/settings/settings').then(
                (component) => component.Settings,
              ),
          },
        ],
      },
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
    ],
  },
];
