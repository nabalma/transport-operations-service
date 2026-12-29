import { Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { DropdownDirective } from '@app/shared/directives/dropdown/dropdown.directive';
import { LucideChevronDown } from '@lucide/angular';
import { SearchField } from '@app/shared/components/search-field/search-field';

@Component({
  imports: [DropdownDirective, LucideChevronDown, SearchField, TranslatePipe],
  selector: 'app-vehicle-list',
  styleUrl: './vehicle-list.scss',
  templateUrl: './vehicle-list.html',
})
export class VehicleList {
  readonly searchTerm = signal('');
  readonly selectedCarrierId = signal<string | null>(null);

  onSearchChange(value: string): void {
    this.searchTerm.set(value);
  }

  onCarrierChange(carrierId: string | null): void {
    this.selectedCarrierId.set(carrierId);
  }
}
