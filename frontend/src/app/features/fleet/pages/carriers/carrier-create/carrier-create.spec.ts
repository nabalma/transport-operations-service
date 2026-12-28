import { TestBed } from '@angular/core/testing';

import { FleetService } from '@app/api/orval/fleet';
import { CarrierCreate } from './carrier-create';

describe('CarrierCreateService', () => {
  let service: CarrierCreate;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        CarrierCreate,
        {
          provide: FleetService,
          useValue: {},
        },
      ],
    });

    service = TestBed.inject(CarrierCreate);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
