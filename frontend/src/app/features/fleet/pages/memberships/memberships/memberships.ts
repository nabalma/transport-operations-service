import { Component, computed, inject, signal, DestroyRef } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { LucideChevronDown, LucideTrash } from '@lucide/angular';

import { DropdownDirective } from '@app/shared/directives/dropdown/dropdown.directive';
import { Pagination } from '@app/shared/components/pagination/pagination';
import { Alert } from '@app/shared/components/alert/alert';
import { MembershipsService } from './services/memberships.service';
import { DocumentScopesEnum, DocumentTypesEnum } from '@app/api/orval/models';
import type {
  CarrierSummary,
  MembershipTypeEnum,
  VehicleMembershipEligibleSummary,
  VehicleApprovalDetails,
  VehicleMembershipRequestWithDocumentsInput,
} from '@app/api/orval/models';
import { StatusBadge } from '@app/shared/components/status-badge/status-badge';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';

import { SearchField } from '@app/shared/components/search-field/search-field';

interface SelectedDocument {
  file: File;
  documentType: DocumentTypesEnum;
  scope: DocumentScopesEnum;
}

@Component({
  imports: [
    Alert,
    ReactiveFormsModule,
    TranslatePipe,
    DropdownDirective,
    LucideChevronDown,
    Pagination,
    SearchField,
    StatusBadge,
    LucideTrash,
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
  readonly submissionMessage = signal<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  readonly requestSubmitted = signal(false);

  readonly selectedCarrierId = signal<string | null>(null);
  readonly selectedVehicle = signal<VehicleMembershipEligibleSummary | null>(null);
  readonly selectedMembershipRequest = signal<VehicleApprovalDetails | null>(null);
  readonly decisionAction = signal<'approve' | 'reject' | null>(null);
  readonly decisionComment = signal('');

  readonly currentPage = this.membershipsService.currentPage;
  readonly totalCount = this.membershipsService.totalCount;
  readonly pageSize = this.membershipsService.pageSize;

  private readonly destroyRef = inject(DestroyRef);
  private readonly searchInput$ = new Subject<string>();

  readonly searchTerm = signal('');

  readonly selectedDocuments = signal<readonly SelectedDocument[]>([]);

  readonly documentTypes = Object.values(DocumentTypesEnum);
  readonly documentScopes = Object.values(DocumentScopesEnum);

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
    this.submissionMessage.set(null);
    this.selectedVehicle.set(vehicle);
    this.selectedMembershipRequest.set(null);
    this.selectedDocuments.set([]);
    this.requestForm.reset({
      requestedEntryDate: '',
      membershipType: 'SPOT',
    });
  }
  onRequestedEntry(vehicle: VehicleMembershipEligibleSummary): void {
    const requestId = vehicle.open_membership_request?.id;

    if (!requestId) {
      return;
    }

    this.submissionMessage.set(null);
    this.selectedVehicle.set(vehicle);
    this.selectedMembershipRequest.set(null);

    this.membershipsService.loadMembershipRequestDetails(requestId).subscribe({
      next: (membershipRequest) => {
        this.selectedMembershipRequest.set(membershipRequest);
      },
    });
  }

  onDecisionActionSelected(action: 'approve' | 'reject'): void {
    this.decisionAction.set(action);
    this.decisionComment.set('');
  }

  onDecisionCancelled(): void {
    this.decisionAction.set(null);
    this.decisionComment.set('');
  }

  onDecisionCommentChanged(event: Event): void {
    const textarea = event.target as HTMLTextAreaElement;
    this.decisionComment.set(textarea.value);
  }

  onDocumentsSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = input.files ? Array.from(input.files) : [];

    const newDocuments: SelectedDocument[] = files.map((file) => ({
      file,
      documentType: DocumentTypesEnum.OTHER,
      scope: DocumentScopesEnum.VEHICLE,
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

  onDocumentTypeChange(index: number, documentType: DocumentTypesEnum): void {
    const documents = [...this.selectedDocuments()];

    documents[index] = {
      ...documents[index],
      documentType,
    };

    this.selectedDocuments.set(documents);
  }

  onDocumentScopeChange(index: number, scope: DocumentScopesEnum): void {
    const documents = [...this.selectedDocuments()];

    documents[index] = {
      ...documents[index],
      scope,
    };

    this.selectedDocuments.set(documents);
  }

  onCancelRequest(): void {
    this.selectedVehicle.set(null);
    this.requestSubmitted.set(false);
    this.selectedMembershipRequest.set(null);
    this.selectedDocuments.set([]);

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

    const vehicle = this.selectedVehicle();

    if (!vehicle) {
      return;
    }

    const payload: VehicleMembershipRequestWithDocumentsInput = {
      vehicle: vehicle.id,
      requested_entry_date: this.requestForm.controls.requestedEntryDate.value,
      membership_type: this.requestForm.controls.membershipType.value,
      documents: this.selectedDocuments().map((document) => document.file),
      document_types: this.selectedDocuments().map((document) => document.documentType),
      document_scopes: this.selectedDocuments().map((document) => document.scope),
    };

    this.membershipsService.submitMembershipRequest(payload).subscribe({
      next: () => {
        this.submissionMessage.set({
          type: 'success',
          text: 'fleet.memberships.request.submissionSuccess',
        });

        this.requestSubmitted.set(true);
        this.selectedDocuments.set([]);
        this.requestForm.reset({
          requestedEntryDate: '',
          membershipType: 'SPOT',
        });
        this.membershipsService.load();
      },
      error: () => {
        this.submissionMessage.set({
          type: 'error',
          text: 'fleet.memberships.request.submissionError',
        });
      },
    });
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
  onRemoveDocument(index: number): void {
    const documents = [...this.selectedDocuments()];
    documents.splice(index, 1);
    this.selectedDocuments.set(documents);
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
