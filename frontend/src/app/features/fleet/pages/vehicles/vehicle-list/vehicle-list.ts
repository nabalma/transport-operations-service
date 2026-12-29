import { Component, computed, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { DropdownDirective } from '@app/shared/directives/dropdown/dropdown.directive';
import { LucideChevronDown } from '@lucide/angular';
import { SearchField } from '@app/shared/components/search-field/search-field';
import { VehicleListService } from './services/vehicle-list.service';
import { DatePipe } from '@angular/common';
import { StatusBadge } from '@app/shared/components/status-badge/status-badge';

@Component({
  imports: [
    DatePipe,
    DropdownDirective,
    LucideChevronDown,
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
  readonly searchTerm = signal('');
  readonly selectedCarrierId = signal<string | null>(null);
  readonly vehicles = this.vehicleListService.vehicles;
  readonly carriers = this.vehicleListService.carriers;
  readonly totalCount = this.vehicleListService.totalCount;
  readonly loading = this.vehicleListService.loading;
  readonly error = this.vehicleListService.error;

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
    this.searchTerm.set(value);
  }

  onCarrierChange(carrierId: string | null): void {
    this.selectedCarrierId.set(carrierId);
  }

  constructor() {
    this.vehicleListService.load();
  }
}
