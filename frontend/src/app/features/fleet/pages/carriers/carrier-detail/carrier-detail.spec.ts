import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { CarrierDetail } from './carrier-detail';
import { CarrierDetailService } from './services/carrier-detail.service';
import { provideTranslateService } from '@ngx-translate/core';

describe('CarrierDetail', () => {
  let component: CarrierDetail;
  let fixture: ComponentFixture<CarrierDetail>;

  const carrierDetailServiceMock = {
    carrier: signal(null),
    loading: signal(false),
    load: vi.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarrierDetail],
      providers: [
        provideTranslateService(),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: vi.fn().mockReturnValue('carrier-1'),
              },
            },
          },
        },
        {
          provide: CarrierDetailService,
          useValue: carrierDetailServiceMock,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CarrierDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load the carrier from the route id', () => {
    expect(carrierDetailServiceMock.load).toHaveBeenCalledWith('carrier-1');
  });
});
