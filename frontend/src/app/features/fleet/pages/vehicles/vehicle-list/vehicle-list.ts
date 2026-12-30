import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { DropdownDirective } from '@app/shared/directives/dropdown/dropdown.directive';
import { SearchField } from '@app/shared/components/search-field/search-field';
import { VehicleListService } from './services/vehicle-list.service';
import { DatePipe } from '@angular/common';
import { StatusBadge } from '@app/shared/components/status-badge/status-badge';
import { Pagination } from '@app/shared/components/pagination/pagination';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { RouterLink } from '@angular/router';
import { AuthService } from '@app/core/auth/auth.service';
import { LucideChevronDown, LucidePlus } from '@lucide/angular';

@Component({
  imports: [
    DatePipe,
    DropdownDirective,
    LucideChevronDown,
    LucidePlus,
    Pagination,
    RouterLink,
    SearchField,
    StatusBadge,
    TranslatePipe,
  ],
  selector: 'app-vehicle-list',
  styleUrl: './vehicle-list.scss',
  templateUrl: './vehicle-list.html',
})
export class VehicleList {
  private readonly vehicleListService = inject(VehicleListService);
  private readonly authService = inject(AuthService);

  readonly searchTerm = signal('');
  readonly selectedCarrierId = signal<string | null>(null);
  readonly vehicles = this.vehicleListService.vehicles;
  readonly carriers = this.vehicleListService.carriers;
  readonly totalCount = this.vehicleListService.totalCount;
  readonly loading = this.vehicleListService.loading;
  readonly error = this.vehicleListService.error;
  readonly currentPage = this.vehicleListService.currentPage;
  readonly pageSize = this.vehicleListService.pageSize;
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchInput$ = new Subject<string>();

  readonly canCreateVehicle = computed(() =>
    this.authService.hasPermission('fleet', 'fleet.vehicles', 'create'),
  );

  onPageChange(page: number): void {
    this.vehicleListService.loadPage(page);
  }

  readonly selectedCarrier = computed(() => {
    const carrierId = this.selectedCarrierId();

    if (!carrierId) {
      return null;
    }

    return this.carriers().find((carrier) => carrier.id === carrierId) ?? null;
  });

  getCarrierName(carrierId: string): string {
    return this.carriers().find((carrier) => carrier.id === carrierId)?.name ?? '—';
  }

  getTotalCapacity(vehicleId: string): number {
    const vehicle = this.vehicles().find((item) => item.id === vehicleId);

    return (
      vehicle?.tanker_compartments.reduce(
        (total, compartment) => total + compartment.capacity_liters,
        0,
      ) ?? 0
    );
  }

  getFleetEntryDate(vehicleId: string): string | null {
    const vehicle = this.vehicles().find((item) => item.id === vehicleId);

    return (
      vehicle?.vehicle_memberships.find((membership) => membership.status === 'ACTIVE')
        ?.entry_date ?? null
    );
  }
  onSearchChange(value: string): void {
    this.searchInput$.next(value.trim());
  }

  onCarrierChange(carrierId: string | null): void {
    this.selectedCarrierId.set(carrierId);

    this.vehicleListService.load({
      carrier: carrierId ?? undefined,
      display_registration__icontains: this.searchTerm() || undefined,
    });
  }

  constructor() {
    this.searchInput$
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((searchTerm) => {
        this.searchTerm.set(searchTerm);

        this.vehicleListService.load({
          carrier: this.selectedCarrierId() ?? undefined,
          display_registration__icontains: searchTerm || undefined,
        });
      });

    this.vehicleListService.load();
  }
}
