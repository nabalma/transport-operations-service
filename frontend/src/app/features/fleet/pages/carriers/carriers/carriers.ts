import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import {
  LucideBuilding,
  LucideEllipsis,
  LucideEye,
  LucidePlus,
  LucideSearch,
  LucideChevronDown,
} from '@lucide/angular';
import { TankerTruck } from '@app/shared/icons/tanker-truck/tanker-truck';
import { DropdownDirective } from '@app/shared/directives/dropdown/dropdown.directive';
import { CarriersService } from './services/carriers.service';
import { DatePipe } from '@angular/common';
import { StatusBadge } from '@app/shared/components/status-badge/status-badge';
import type { FleetCarriersListStatus } from '@app/api/orval/models';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { RouterLink } from '@angular/router';
import { Pagination } from '@app/shared/components/pagination/pagination';
import {
  ConfirmationDialog,
  type ConfirmationDialogType,
} from '@app/shared/components/confirmation-dialog/confirmation-dialog';

import { AuthService } from '@app/core/auth/auth.service';

type CarrierConfirmationAction = 'deactivate' | 'reactivate' | 'delete';

@Component({
  imports: [
    TranslatePipe,
    LucideBuilding,
    LucideEllipsis,
    LucideEye,
    LucidePlus,
    LucideSearch,
    TankerTruck,
    LucideChevronDown,
    DropdownDirective,
    DatePipe,
    StatusBadge,
    RouterLink,
    Pagination,
    ConfirmationDialog,
  ],
  selector: 'app-carriers',
  styleUrl: './carriers.scss',
  templateUrl: './carriers.html',
})
export class Carriers {
  private readonly carriersService = inject(CarriersService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchInput$ = new Subject<string>();

  readonly searchTerm = signal('');
  readonly selectedStatus = signal<FleetCarriersListStatus | undefined>(undefined);

  readonly confirmationAction = signal<CarrierConfirmationAction | null>(null);
  readonly isConfirmationDialogOpen = computed(() => this.confirmationAction() !== null);

  private readonly authService = inject(AuthService);

  readonly canCreateCarrier = computed(() =>
    this.authService.hasPermission('fleet', 'fleet.carriers', 'create'),
  );

  readonly canUpdateCarrier = computed(() =>
    this.authService.hasPermission('fleet', 'fleet.carriers', 'update'),
  );

  readonly canDeleteCarrier = computed(() =>
    this.authService.hasPermission('fleet', 'fleet.carriers', 'destroy'),
  );

  readonly canListVehicles = computed(() =>
    this.authService.hasPermission('fleet', 'fleet.vehicles', 'list'),
  );

  readonly canShowCarrierActions = computed(
    () => this.canUpdateCarrier() || this.canListVehicles() || this.canDeleteCarrier(),
  );

  readonly confirmationConfig = computed(() => {
    if (this.confirmationAction() === 'delete') {
      return {
        type: 'danger' as ConfirmationDialogType,
        title: 'fleet.carriers.confirmation.delete.title',
        message: 'fleet.carriers.confirmation.delete.message',
        confirmLabel: 'fleet.carriers.confirmation.delete.confirm',
      };
    }
    if (this.confirmationAction() === 'reactivate') {
      return {
        type: 'info' as ConfirmationDialogType,
        title: 'fleet.carriers.confirmation.reactivate.title',
        message: 'fleet.carriers.confirmation.reactivate.message',
        confirmLabel: 'fleet.carriers.confirmation.reactivate.confirm',
      };
    }

    return {
      type: 'warning' as ConfirmationDialogType,
      title: 'fleet.carriers.confirmation.deactivate.title',
      message: 'fleet.carriers.confirmation.deactivate.message',
      confirmLabel: 'fleet.carriers.confirmation.deactivate.confirm',
    };
  });

  readonly selectedStatusLabel = computed(() => {
    const status = this.selectedStatus();

    return status ? `common.status.${status}` : 'fleet.carriers.allStatuses';
  });

  readonly carriers = this.carriersService.carriers;
  readonly loading = this.carriersService.loading;
  readonly totalCount = this.carriersService.totalCount;
  readonly currentPage = this.carriersService.currentPage;
  readonly pageSize = this.carriersService.pageSize;

  readonly carrierCount = computed(() => this.carriers().length);

  readonly vehicleCount = computed(() =>
    this.carriers().reduce((total, carrier) => total + (carrier.vehicle_count ?? 0), 0),
  );

  onSearch(value: string): void {
    this.searchInput$.next(value.trim());
  }

  onStatusChange(status: FleetCarriersListStatus | undefined): void {
    this.selectedStatus.set(status);

    this.carriersService.load({
      name__icontains: this.searchTerm() || undefined,
      status,
    });
  }

  onPageChange(page: number): void {
    this.carriersService.loadPage(page);
  }

  openConfirmationDialog(action: CarrierConfirmationAction): void {
    this.confirmationAction.set(action);
  }

  constructor() {
    this.searchInput$
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((searchTerm) => {
        this.searchTerm.set(searchTerm);

        this.carriersService.load({
          name__icontains: searchTerm || undefined,
          status: this.selectedStatus(),
        });
      });

    this.carriersService.load();
  }
}
