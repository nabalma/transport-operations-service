import { TestBed } from '@angular/core/testing';

import { FleetService } from '@app/api/orval/fleet';
import { CarrierCreateService } from './carrier-create.service';

describe('CarrierCreateService', () => {
  let service: CarrierCreateService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        CarrierCreateService,
        {
          provide: FleetService,
          useValue: {},
        },
      ],
    });

    service = TestBed.inject(CarrierCreateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
