import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VehicleDocuments } from './vehicle-documents';
import { provideTranslateService } from '@ngx-translate/core';

describe('VehicleDocuments', () => {
  let component: VehicleDocuments;
  let fixture: ComponentFixture<VehicleDocuments>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VehicleDocuments],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(VehicleDocuments);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the vehicle documents title', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('h2')?.textContent).toContain('fleet.vehicleDocuments.title');
  });
});
