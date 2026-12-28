import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CarrierCreate } from './carrier-create';

describe('CarrierCreate', () => {
  let component: CarrierCreate;
  let fixture: ComponentFixture<CarrierCreate>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarrierCreate],
    }).compileComponents();

    fixture = TestBed.createComponent(CarrierCreate);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
