import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Carriers } from './carriers';

describe('Carriers', () => {
  let component: Carriers;
  let fixture: ComponentFixture<Carriers>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Carriers],
    }).compileComponents();

    fixture = TestBed.createComponent(Carriers);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
