import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { FleetService } from '@app/api/orval/fleet';
import type { Carrier } from '@app/api/orval/models';
import { CarriersService } from './carriers.service';

describe('CarriersService', () => {
  let service: CarriersService;

  const fleetApiMock = {
    fleetCarriersList: vi.fn(),
  };

  const carriers: Carrier[] = [
    {
      id: 'carrier-1',
      name: 'TransPétrole',
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-15T00:00:00Z',
      created_by: null,
      updated_by: null,
      is_deleted: false,
      deleted_at: null,
      deleted_by: null,
      deleted_reason: null,
      vehicle_count: 7,
      status: 'ACTIVE',
    },
    {
      id: 'carrier-2',
      name: 'PetroLog',
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-15T00:00:00Z',
      created_by: null,
      updated_by: null,
      is_deleted: false,
      deleted_at: null,
      deleted_by: null,
      deleted_reason: null,
      vehicle_count: 3,
      status: 'ACTIVE',
    },
  ];

  beforeEach(() => {
    fleetApiMock.fleetCarriersList.mockReturnValue(
      of({
        count: carriers.length,
        next: null,
        previous: null,
        results: carriers,
      }),
    );

    TestBed.configureTestingModule({
      providers: [
        CarriersService,
        {
          provide: FleetService,
          useValue: fleetApiMock,
        },
      ],
    });

    service = TestBed.inject(CarriersService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should load carriers from the API', () => {
    service.load();

    expect(fleetApiMock.fleetCarriersList).toHaveBeenCalledOnce();
    expect(service.carriers()).toEqual(carriers);
  });

  it('should stop loading after receiving carriers', () => {
    service.load();

    expect(service.loading()).toBe(false);
  });
});
