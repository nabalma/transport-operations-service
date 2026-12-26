import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VehicleList } from './vehicle-list';
import { provideTranslateService } from '@ngx-translate/core';

describe('VehicleList', () => {
  let component: VehicleList;
  let fixture: ComponentFixture<VehicleList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VehicleList],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(VehicleList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('should display the vehicle list title', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('h2')?.textContent).toContain('fleet.vehicles.title');
  });
});
