import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import type { CarrierCreateInput } from '@app/api/orval/models';
import { BackLink } from '@app/shared/components/back-link/back-link';
import { getHttpErrorMessage, isGlobalError } from '@app/core/utils/http-error';
import { CarrierCreateService } from './services/carrier-create.service';

@Component({
  imports: [ReactiveFormsModule, TranslatePipe, BackLink],
  selector: 'app-carrier-create',
  styleUrl: './carrier-create.scss',
  templateUrl: './carrier-create.html',
})
export class CarrierCreate {
  private readonly router = inject(Router);
  private readonly carrierCreateService = inject(CarrierCreateService);

  readonly isLoading = this.carrierCreateService.loading;
  readonly createError = signal<string | null>(null);

  readonly carrierForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(255)],
    }),
    address: new FormControl('', {
      nonNullable: true,
    }),
    contactPhone: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(50)],
    }),
    contactEmail: new FormControl('', {
      nonNullable: true,
      validators: [Validators.email],
    }),
  });

  onCancel(): void {
    this.router.navigate(['/fleet/carriers']);
  }

  onSubmit(): void {
    if (this.carrierForm.invalid) {
      this.carrierForm.markAllAsTouched();
      return;
    }

    this.createError.set(null);

    const formValue = this.carrierForm.getRawValue();

    const payload: CarrierCreateInput = {
      name: formValue.name.trim(),
      address: formValue.address.trim() || undefined,
      contact_phone: formValue.contactPhone.trim() || undefined,
      contact_email: formValue.contactEmail.trim() || undefined,
    };

    this.carrierCreateService.create(payload).subscribe({
      next: (carrier) => {
        this.router.navigate(['/fleet/carriers', carrier.id]);
      },
      error: (error: unknown) => {
        if (isGlobalError(error)) {
          return;
        }

        this.createError.set(getHttpErrorMessage(error));
      },
    });
  }
}
