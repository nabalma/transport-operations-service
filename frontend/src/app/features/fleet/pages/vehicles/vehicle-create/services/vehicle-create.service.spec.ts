import { TestBed } from '@angular/core/testing';
import { VehicleCreateService } from './vehicle-create.service';

describe('VehicleCreateService', () => {
  let service: VehicleCreateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(VehicleCreateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
