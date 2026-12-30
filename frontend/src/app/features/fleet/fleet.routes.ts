import { Routes } from '@angular/router';

import { moduleGuard } from '@app/core/guards/module.guard';
import { permissionGuard } from '@app/core/guards/permission-guard';

export const fleetRoutes: Routes = [
  {
    path: 'fleet',
    loadComponent: () =>
      import('@app/features/fleet/pages/fleet-dashboard/fleet-dashboard').then(
        (component) => component.FleetDashboard,
      ),
    canActivate: [moduleGuard('fleet')],
    children: [
      {
        path: 'vehicles/new',
        loadComponent: () =>
          import('@app/features/fleet/pages/vehicles/vehicle-create/vehicle-create').then(
            (component) => component.VehicleCreate,
          ),
        canActivate: [permissionGuard('fleet', 'fleet.vehicles', 'create')],
      },
      {
        path: 'vehicles/list',
        loadComponent: () =>
          import('@app/features/fleet/pages/vehicles/vehicle-list/vehicle-list').then(
            (component) => component.VehicleList,
          ),
        canActivate: [permissionGuard('fleet', 'fleet.vehicles', 'list')],
      },
      {
        path: 'vehicles/documents',
        loadComponent: () =>
          import('@app/features/fleet/pages/vehicles/vehicle-documents/vehicle-documents').then(
            (component) => component.VehicleDocuments,
          ),
        canActivate: [permissionGuard('fleet', 'fleet.vehicles', 'list')],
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
        canActivate: [permissionGuard('fleet', 'fleet.vehicle_memberships', 'list')],
      },
      {
        path: 'inspections',
        loadComponent: () =>
          import('@app/features/fleet/pages/inspections/inspections/inspections').then(
            (component) => component.Inspections,
          ),
        canActivate: [permissionGuard('fleet', 'fleet.inspections', 'list')],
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
        canActivate: [permissionGuard('fleet', 'fleet.downtimes', 'list')],
      },
      {
        path: 'availability',
        loadComponent: () =>
          import('@app/features/fleet/pages/availability/availability/availability').then(
            (component) => component.Availability,
          ),
        canActivate: [permissionGuard('fleet', 'fleet.vehicle_availability_evaluations', 'list')],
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
];
