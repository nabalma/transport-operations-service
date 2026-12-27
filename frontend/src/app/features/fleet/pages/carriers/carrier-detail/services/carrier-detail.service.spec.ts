import { TestBed } from '@angular/core/testing';
import { CarrierDetailService } from './carrier-detail.service';

describe('CarrierDetailService', () => {
  let service: CarrierDetailService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CarrierDetailService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
