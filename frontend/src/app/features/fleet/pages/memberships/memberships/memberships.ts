import { Component, computed, inject, signal, DestroyRef } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { LucideChevronDown } from '@lucide/angular';

import { DropdownDirective } from '@app/shared/directives/dropdown/dropdown.directive';
import { Pagination } from '@app/shared/components/pagination/pagination';
import { MembershipsService } from './services/memberships.service';
import { DocumentTypeEnum, ScopeEnum } from '@app/api/orval/models';
import type {
  CarrierSummary,
  MembershipTypeEnum,
  VehicleMembershipEligibleSummary,
} from '@app/api/orval/models';
import { StatusBadge } from '@app/shared/components/status-badge/status-badge';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';

import { SearchField } from '@app/shared/components/search-field/search-field';

interface SelectedDocument {
  file: File;
  documentType: DocumentTypeEnum;
  scope: ScopeEnum;
}

@Component({
  imports: [
    ReactiveFormsModule,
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

  readonly selectedDocuments = signal<readonly SelectedDocument[]>([]);

  readonly documentTypes = Object.values(DocumentTypeEnum);
  readonly documentScopes = Object.values(ScopeEnum);

  readonly requestForm = new FormGroup({
    requestedEntryDate: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    membershipType: new FormControl<MembershipTypeEnum>('SPOT', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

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

  onDocumentsSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = input.files ? Array.from(input.files) : [];

    const newDocuments: SelectedDocument[] = files.map((file) => ({
      file,
      documentType: DocumentTypeEnum.OTHER,
      scope: ScopeEnum.VEHICLE,
    }));

    const existingDocuments = this.selectedDocuments();

    const allDocuments = [...existingDocuments, ...newDocuments].filter(
      (document, index, documents) =>
        documents.findIndex(
          (candidate) =>
            candidate.file.name === document.file.name &&
            candidate.file.size === document.file.size &&
            candidate.file.lastModified === document.file.lastModified,
        ) === index,
    );

    this.selectedDocuments.set(allDocuments);
    input.value = '';
  }

  onDocumentTypeChange(index: number, documentType: DocumentTypeEnum): void {
    const documents = [...this.selectedDocuments()];

    documents[index] = {
      ...documents[index],
      documentType,
    };

    this.selectedDocuments.set(documents);
  }

  onDocumentScopeChange(index: number, scope: ScopeEnum): void {
    const documents = [...this.selectedDocuments()];

    documents[index] = {
      ...documents[index],
      scope,
    };

    this.selectedDocuments.set(documents);
  }

  onCancelRequest(): void {
    this.selectedVehicle.set(null);
    this.requestForm.reset({
      requestedEntryDate: '',
      membershipType: 'SPOT',
    });
  }

  onSubmitRequest(): void {
    if (this.requestForm.invalid) {
      this.requestForm.markAllAsTouched();
      return;
    }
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
