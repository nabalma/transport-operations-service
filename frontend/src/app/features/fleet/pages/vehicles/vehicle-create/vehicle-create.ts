import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { VehicleCreateService, type VehicleCreatePayload } from './services/vehicle-create.service';
import { TranslatePipe } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { LucideChevronDown, LucidePlus } from '@lucide/angular';
import { DropdownDirective } from '@app/shared/directives/dropdown/dropdown.directive';
import { BackLink } from '@app/shared/components/back-link/back-link';

@Component({
  imports: [
    ReactiveFormsModule,
    TranslatePipe,
    DropdownDirective,
    LucideChevronDown,
    LucidePlus,
    BackLink,
  ],
  selector: 'app-vehicle-create',
  styleUrl: './vehicle-create.scss',
  templateUrl: './vehicle-create.html',
})
export class VehicleCreate {
  private readonly formBuilder = inject(FormBuilder);
  private readonly vehicleCreateService = inject(VehicleCreateService);

  readonly carriers = this.vehicleCreateService.carriers;
  readonly isLoading = this.vehicleCreateService.loading;
  readonly loadError = this.vehicleCreateService.error;

  private readonly router = inject(Router);
  readonly createError = signal<string | null>(null);

  readonly selectedCarrierId = signal<string | null>(null);

  readonly selectedCarrier = computed(() => {
    const carrierId = this.selectedCarrierId();

    if (!carrierId) {
      return null;
    }

    return this.carriers().find((carrier) => carrier.id === carrierId) ?? null;
  });

  readonly vehicleForm = this.formBuilder.nonNullable.group({
    carrier: ['', Validators.required],
    tractor_registration: ['', [Validators.required, Validators.maxLength(50)]],
    tractor_manufacture_year: [
      new Date().getFullYear(),
      [Validators.required, Validators.min(0), Validators.max(32767)],
    ],
    tanker_registration: ['', [Validators.required, Validators.maxLength(50)]],
    tanker_manufacture_year: [
      new Date().getFullYear(),
      [Validators.required, Validators.min(0), Validators.max(32767)],
    ],
    vehicle_coupling_start_date: ['', Validators.required],
    vehicle_coupling_end_date: [''],
    tanker_compartments: this.formBuilder.array([
      this.formBuilder.nonNullable.group({
        compartment_number: [1, [Validators.required, Validators.min(1)]],
        capacity_liters: [0, [Validators.required, Validators.min(1)]],
      }),
    ]),
  });

  addTankerCompartment(): void {
    const compartmentNumber = this.vehicleForm.controls.tanker_compartments.length + 1;
    this.vehicleForm.controls.tanker_compartments.push(
      this.formBuilder.nonNullable.group({
        compartment_number: [compartmentNumber, [Validators.required, Validators.min(1)]],
        capacity_liters: [0, [Validators.required, Validators.min(1)]],
      }),
    );
  }

  removeTankerCompartment(index: number): void {
    if (this.vehicleForm.controls.tanker_compartments.length <= 1) {
      return;
    }

    this.vehicleForm.controls.tanker_compartments.removeAt(index);
  }

  onCarrierChange(carrierId: string): void {
    this.selectedCarrierId.set(carrierId);
    this.vehicleForm.controls.carrier.setValue(carrierId);
  }

  onCancel(): void {
    this.router.navigate(['/fleet/vehicles/list']);
  }

  onSubmit(): void {
    if (this.vehicleForm.invalid) {
      this.vehicleForm.markAllAsTouched();
      return;
    }

    this.createError.set(null);

    const formValue = this.vehicleForm.getRawValue();

    const payload: VehicleCreatePayload = {
      carrier: formValue.carrier,
      tractor_registration: formValue.tractor_registration.trim(),
      tractor_manufacture_year: formValue.tractor_manufacture_year,
      tanker_registration: formValue.tanker_registration.trim(),
      tanker_manufacture_year: formValue.tanker_manufacture_year,
      vehicle_coupling_start_date: formValue.vehicle_coupling_start_date,
      vehicle_coupling_end_date: formValue.vehicle_coupling_end_date || null,
      tanker_compartments: formValue.tanker_compartments.map((compartment) => ({
        compartment_number: compartment.compartment_number,
        capacity_liters: compartment.capacity_liters,
      })),
    };

    this.vehicleCreateService.create(payload).subscribe({
      next: () => {
        this.router.navigate(['/fleet/vehicles/list']);
      },
      error: () => {
        this.createError.set('fleet.vehicles.createPage.errors.create');
      },
    });
  }

  constructor() {
    this.vehicleCreateService.load();
  }
}
