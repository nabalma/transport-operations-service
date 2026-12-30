import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VehicleCreate } from './vehicle-create';
import { provideTranslateService, TranslatePipe } from '@ngx-translate/core';

describe('VehicleCreate', () => {
  let component: VehicleCreate;
  let fixture: ComponentFixture<VehicleCreate>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VehicleCreate],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(VehicleCreate);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
