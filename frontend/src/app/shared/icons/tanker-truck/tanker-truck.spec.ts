import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TankerTruck } from './tanker-truck';

describe('TankerTruck', () => {
  let component: TankerTruck;
  let fixture: ComponentFixture<TankerTruck>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TankerTruck],
    }).compileComponents();

    fixture = TestBed.createComponent(TankerTruck);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
