import { Component, computed, inject, signal, DestroyRef } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LucideChevronDown } from '@lucide/angular';

import { DropdownDirective } from '@app/shared/directives/dropdown/dropdown.directive';
import { Pagination } from '@app/shared/components/pagination/pagination';
import { MembershipsService } from './services/memberships.service';
import type { VehicleMembershipEligibleSummary, CarrierSummary } from '@app/api/orval/models';
import { StatusBadge } from '@app/shared/components/status-badge/status-badge';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';

import { SearchField } from '@app/shared/components/search-field/search-field';

@Component({
  imports: [
    TranslatePipe,
    DropdownDirective,
    LucideChevronDown,
    Pagination,
    SearchField,
    StatusBadge,
  ],
  selector: 'app-memberships',
  styleUrl: './memberships.scss',
  templateUrl: './memberships.html',
})
export class Memberships {
  private readonly membershipsService = inject(MembershipsService);

  readonly vehicles = this.membershipsService.vehicles;
  readonly carriers = this.membershipsService.carriers;
  readonly loading = this.membershipsService.loading;
  readonly error = this.membershipsService.error;

  readonly selectedCarrierId = signal<string | null>(null);
  readonly selectedVehicle = signal<VehicleMembershipEligibleSummary | null>(null);

  readonly currentPage = this.membershipsService.currentPage;
  readonly totalCount = this.membershipsService.totalCount;
  readonly pageSize = this.membershipsService.pageSize;

  private readonly destroyRef = inject(DestroyRef);
  private readonly searchInput$ = new Subject<string>();

  readonly searchTerm = signal('');

  readonly selectedCarrier = computed(() => {
    const carrierId = this.selectedCarrierId();

    if (!carrierId) {
      return null;
    }

    return this.carriers().find((carrier) => carrier.id === carrierId) ?? null;
  });

  getCarrierName(carrier?: CarrierSummary): string {
    return carrier?.name ?? '—';
  }

  getTotalCapacity(vehicle: VehicleMembershipEligibleSummary): number {
    return vehicle.tanker_compartments.reduce(
      (total, compartment) => total + compartment.capacity_liters,
      0,
    );
  }

  onRequestEntry(vehicle: VehicleMembershipEligibleSummary): void {
    this.selectedVehicle.set(vehicle);
  }

  onPageChange(page: number): void {
    this.membershipsService.loadPage(page);
  }

  onSearchChange(searchTerm: string): void {
    this.searchTerm.set(searchTerm);
    this.searchInput$.next(searchTerm);
  }

  onCarrierChange(carrierId: string | null): void {
    this.selectedCarrierId.set(carrierId);

    this.membershipsService.load({
      carrier: carrierId ?? undefined,
      display_registration__icontains: this.searchTerm() || undefined,
    });
  }

  constructor() {
    this.searchInput$
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((searchTerm) => {
        this.membershipsService.load({
          carrier: this.selectedCarrierId() ?? undefined,
          display_registration__icontains: searchTerm || undefined,
        });
      });
    this.membershipsService.load();
  }
}
