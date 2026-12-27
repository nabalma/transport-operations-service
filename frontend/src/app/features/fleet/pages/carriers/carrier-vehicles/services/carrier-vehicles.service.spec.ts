import { TestBed } from '@angular/core/testing';
import { CarrierVehiclesService } from './carrier-vehicles.service';

describe('CarrierVehiclesService', () => {
  let service: CarrierVehiclesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CarrierVehiclesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
