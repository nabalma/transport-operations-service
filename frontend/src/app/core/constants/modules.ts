import type { AccessibleMenus, ModulesEnum } from '@app/api/orval/models';
import type { LucideIcon } from '@lucide/angular';
import {
  LucideBuilding,
  LucideTruck,
  LucideFiles,
  LucideClipboardList,
  LucideClipboardCheck,
  LucideHouse,
  LucideTriangleExclamationPoint,
  LucideCalendarClock,
  LucideWrench,
  LucideRotateCcwClock,
  LucideCirclePause,
  LucideCircleCheck,
  LucideSettings,
  LucideRoute,
  LucideList,
  LucideIdCard,
  LucideUsers,
  LucideFolderOpen,
  LucideWallet,
  LucideHardHat,
  LucideShieldCheck,
  LucideFileSearch,
  LucideNetwork,
  LucideUserRoundCog,
  LucideLayoutGrid,
} from '@lucide/angular';

import { TankerTruck } from '@app/shared/icons/tanker-truck/tanker-truck';

// Récupérer le type des menus associés à un module.
type MenuId<M extends ModulesEnum> = NonNullable<AccessibleMenus[M]>[number];

export interface MenuConfig {
  readonly label: string;
  readonly icon: LucideIcon;
  readonly route: string;
}

export interface ModuleConfig<M extends ModulesEnum> {
  readonly label: string;
  readonly icon: LucideIcon | typeof TankerTruck;
  readonly illustration: string;
  readonly route: string;
  readonly menus: Readonly<Record<MenuId<M>, MenuConfig>>;
}

// Associer chaque module à son icône.
export const MODULE_ICONS = {
  fleet: TankerTruck,
  trips: LucideRoute,
  drivers: LucideIdCard,
  customers: LucideUsers,
  documents: LucideFolderOpen,
  finance: LucideWallet,
  hsse: LucideHardHat,
  compliance: LucideShieldCheck,
  audit: LucideFileSearch,
  organization: LucideNetwork,
  accounts: LucideUserRoundCog,
} as const;

// Icône utilisée lorsqu'un module est inconnu.
export const DEFAULT_MODULE_ICON = LucideLayoutGrid;

// Configuration commune de la vue d'ensemble des modules.
export const OVERVIEW = {
  label: 'menus.overview',
  icon: LucideHouse,
} as const;

export const MODULES: {
  readonly [M in ModulesEnum]: ModuleConfig<M>;
} = {
  fleet: {
    label: 'modules.fleet',
    icon: MODULE_ICONS.fleet,
    illustration: '/images/sidebar/fleet-illustration.png',
    route: '/fleet',
    menus: {
      carriers: {
        label: 'menus.carriers',
        icon: LucideBuilding,
        route: '/fleet/carriers',
      },
      vehicles: {
        label: 'menus.vehicles',
        icon: LucideTruck,
        route: '/fleet/vehicles/list',
      },
      vehicle_documents: {
        label: 'menus.vehicle_documents',
        icon: LucideFiles,
        route: '/fleet/vehicles/documents',
      },
      memberships: {
        label: 'menus.memberships',
        icon: LucideClipboardList,
        route: '/fleet/memberships',
      },
      inspections: {
        label: 'menus.inspections',
        icon: LucideClipboardCheck,
        route: '/fleet/inspections',
      },
      defects: {
        label: 'menus.defects',
        icon: LucideTriangleExclamationPoint,
        route: '/fleet/defects',
      },
      preventive_maintenance: {
        label: 'menus.preventive_maintenance',
        icon: LucideCalendarClock,
        route: '/fleet/maintenance/preventive',
      },
      corrective_maintenance: {
        label: 'menus.corrective_maintenance',
        icon: LucideWrench,
        route: '/fleet/maintenance/corrective',
      },
      maintenance_history: {
        label: 'menus.maintenance_history',
        icon: LucideRotateCcwClock,
        route: '/fleet/maintenance/history',
      },
      downtimes: {
        label: 'menus.downtimes',
        icon: LucideCirclePause,
        route: '/fleet/downtimes',
      },
      availability: {
        label: 'menus.availability',
        icon: LucideCircleCheck,
        route: '/fleet/availability',
      },
      settings: {
        label: 'menus.settings',
        icon: LucideSettings,
        route: '/fleet/settings',
      },
    },
  },
  trips: {
    label: 'modules.trips',
    icon: MODULE_ICONS.trips,
    illustration: '/images/sidebar/trips-illustration.png',
    route: '/trips',
    menus: {
      trips: {
        label: 'menus.trips',
        icon: LucideList,
        route: '/trips/list',
      },
    },
  },
};
