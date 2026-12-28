import { TestBed } from '@angular/core/testing';
import { CarrierCreate } from './carrier-create';

describe('CarrierCreate', () => {
  let service: CarrierCreate;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CarrierCreate);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
