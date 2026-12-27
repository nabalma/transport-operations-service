import { Location } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';

import { BackLink } from './back-link';

describe('BackLink', () => {
  let component: BackLink;
  let fixture: ComponentFixture<BackLink>;

  const locationMock = {
    back: vi.fn(),
  };

  beforeEach(async () => {
    locationMock.back.mockReset();

    await TestBed.configureTestingModule({
      imports: [BackLink],
      providers: [
        provideTranslateService(),
        {
          provide: Location,
          useValue: locationMock,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BackLink);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('labelKey', 'common.pagination.previous');

    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should go back to the previous page', () => {
    component.goBack();

    expect(locationMock.back).toHaveBeenCalledOnce();
  });
});
