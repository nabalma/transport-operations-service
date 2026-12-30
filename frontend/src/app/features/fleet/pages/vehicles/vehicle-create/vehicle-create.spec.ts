import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';

import { VehicleCreateService } from './services/vehicle-create.service';
import { VehicleCreate } from './vehicle-create';

const vehicleCreateServiceMock = {
  carriers: signal([]),
  loading: signal(false),
  error: signal(false),
  load: vi.fn(),
  create: vi.fn(),
};

describe('VehicleCreate', () => {
  let component: VehicleCreate;
  let fixture: ComponentFixture<VehicleCreate>;

  beforeEach(async () => {
    vi.clearAllMocks();
    vehicleCreateServiceMock.create.mockReturnValue(of({}));

    await TestBed.configureTestingModule({
      imports: [VehicleCreate],
      providers: [
        provideTranslateService(),
        {
          provide: Router,
          useValue: {
            navigate: vi.fn(),
          },
        },
        {
          provide: VehicleCreateService,
          useValue: vehicleCreateServiceMock,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(VehicleCreate);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load carriers when the component is created', () => {
    expect(vehicleCreateServiceMock.load).toHaveBeenCalledOnce();
  });

  it('should initialize with one tanker compartment', () => {
    expect(component.vehicleForm.controls.tanker_compartments.length).toBe(1);
  });

  it('should add a tanker compartment', () => {
    component.addTankerCompartment();

    expect(component.vehicleForm.controls.tanker_compartments.length).toBe(2);
    expect(
      component.vehicleForm.controls.tanker_compartments.at(1).controls.compartment_number.value,
    ).toBe(2);
  });

  it('should remove a tanker compartment', () => {
    component.addTankerCompartment();

    component.removeTankerCompartment(1);

    expect(component.vehicleForm.controls.tanker_compartments.length).toBe(1);
  });

  it('should not remove the last tanker compartment', () => {
    component.removeTankerCompartment(0);

    expect(component.vehicleForm.controls.tanker_compartments.length).toBe(1);
  });

  it('should not submit an invalid form', () => {
    component.onSubmit();

    expect(vehicleCreateServiceMock.create).not.toHaveBeenCalled();
  });

  it('should submit the vehicle with its tanker compartments', () => {
    component.vehicleForm.setValue({
      carrier: 'carrier-id',
      tractor_registration: 'TR-001',
      tractor_manufacture_year: 2026,
      tanker_registration: 'TK-001',
      tanker_manufacture_year: 2026,
      vehicle_coupling_start_date: '2026-12-30',
      vehicle_coupling_end_date: '',
      tanker_compartments: [
        {
          compartment_number: 1,
          capacity_liters: 12000,
        },
      ],
    });

    component.onSubmit();

    expect(vehicleCreateServiceMock.create).toHaveBeenCalledOnce();
    expect(vehicleCreateServiceMock.create).toHaveBeenCalledWith({
      carrier: 'carrier-id',
      tractor_registration: 'TR-001',
      tractor_manufacture_year: 2026,
      tanker_registration: 'TK-001',
      tanker_manufacture_year: 2026,
      vehicle_coupling_start_date: '2026-12-30',
      vehicle_coupling_end_date: null,
      tanker_compartments: [
        {
          compartment_number: 1,
          capacity_liters: 12000,
        },
      ],
    });
  });
});
