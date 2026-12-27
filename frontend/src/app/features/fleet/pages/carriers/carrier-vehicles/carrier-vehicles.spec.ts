import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { CarrierVehicles } from './carrier-vehicles';
import { CarrierVehiclesService } from './services/carrier-vehicles.service';
import { provideTranslateService } from '@ngx-translate/core';

describe('CarrierVehicles', () => {
  let component: CarrierVehicles;
  let fixture: ComponentFixture<CarrierVehicles>;

  const carrierVehiclesServiceMock = {
    carrier: signal(null),
    vehicles: signal([]),
    loading: signal(false),
    loadByCarrier: vi.fn(),
  };

  beforeEach(async () => {
    carrierVehiclesServiceMock.loadByCarrier.mockClear();

    await TestBed.configureTestingModule({
      imports: [CarrierVehicles],
      providers: [
        provideTranslateService(),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: vi.fn().mockReturnValue('carrier-1'),
              },
            },
          },
        },
        {
          provide: CarrierVehiclesService,
          useValue: carrierVehiclesServiceMock,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CarrierVehicles);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load vehicles for the carrier from the route id', () => {
    expect(carrierVehiclesServiceMock.loadByCarrier).toHaveBeenCalledWith('carrier-1');
  });
});
