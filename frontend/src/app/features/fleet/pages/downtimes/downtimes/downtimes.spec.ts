import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Downtimes } from './downtimes';

describe('Downtimes', () => {
  let component: Downtimes;
  let fixture: ComponentFixture<Downtimes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Downtimes],
    }).compileComponents();

    fixture = TestBed.createComponent(Downtimes);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
