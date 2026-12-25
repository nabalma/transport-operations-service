import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Preventive } from './preventive';
import { provideTranslateService } from '@ngx-translate/core';

describe('Preventive', () => {
  let component: Preventive;
  let fixture: ComponentFixture<Preventive>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Preventive],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(Preventive);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
