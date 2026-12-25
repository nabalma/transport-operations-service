import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TripsDashboard } from './trips-dashboard';
import { provideTranslateService } from '@ngx-translate/core';

describe('TripsDashboard', () => {
  let component: TripsDashboard;
  let fixture: ComponentFixture<TripsDashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TripsDashboard],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(TripsDashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
