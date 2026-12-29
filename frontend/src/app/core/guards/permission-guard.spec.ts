import { signal } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  Router,
  RouterStateSnapshot,
  provideRouter,
} from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import type { CurrentUser } from '@app/api/orval/models';
import { AuthService } from '@app/core/auth/auth.service';
import { permissionGuard } from './permission-guard';

describe('permissionGuard', () => {
  const currentUser = signal<CurrentUser | null>(null);

  const authServiceMock = {
    user: currentUser.asReadonly(),
    hasPermission: vi.fn(),
  };

  function executeGuard() {
    const guard = permissionGuard('fleet', 'fleet.carriers', 'create');

    return TestBed.runInInjectionContext(() =>
      guard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
  }

  beforeEach(() => {
    currentUser.set(null);
    authServiceMock.hasPermission.mockReset();

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: authServiceMock,
        },
      ],
    });
  });

  it('should redirect to login when the user is not authenticated', () => {
    const router = TestBed.inject(Router);

    const result = executeGuard();

    expect(result).toEqual(router.createUrlTree(['/login']));
  });

  it('should allow access when the user has the permission', () => {
    currentUser.set({} as CurrentUser);
    authServiceMock.hasPermission.mockReturnValue(true);

    const result = executeGuard();

    expect(result).toBe(true);
  });

  it('should redirect to forbidden when the user lacks the permission', () => {
    currentUser.set({} as CurrentUser);
    authServiceMock.hasPermission.mockReturnValue(false);

    const router = TestBed.inject(Router);
    const result = executeGuard();

    expect(result).toEqual(router.createUrlTree(['/forbidden']));
  });
});
