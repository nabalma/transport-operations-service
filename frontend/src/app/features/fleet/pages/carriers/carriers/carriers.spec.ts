import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Carriers } from './carriers';
import { provideTranslateService } from '@ngx-translate/core';
import { CarriersService } from './services/carriers.service';
import { provideRouter } from '@angular/router';

describe('Carriers', () => {
  let component: Carriers;
  let fixture: ComponentFixture<Carriers>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Carriers],
      providers: [provideTranslateService(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Carriers);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the carriers title', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('h1')?.textContent).toContain('fleet.carriers.title');
  });

  it('should load carriers filtered by name', () => {
    const carriersService = TestBed.inject(CarriersService);
    const loadSpy = vi.spyOn(carriersService, 'load');

    vi.useFakeTimers();

    component.onSearch('petro');
    vi.advanceTimersByTime(300);

    expect(loadSpy).toHaveBeenCalledWith({
      name__icontains: 'petro',
    });
    expect(component.searchTerm()).toBe('petro');
    vi.useRealTimers();
  });

  it('should load carriers filtered by status', () => {
    const carriersService = TestBed.inject(CarriersService);
    const loadSpy = vi.spyOn(carriersService, 'load');

    component.onStatusChange('ACTIVE');

    expect(loadSpy).toHaveBeenCalledWith({
      name__icontains: undefined,
      status: 'ACTIVE',
    });
    expect(component.selectedStatus()).toBe('ACTIVE');
  });
});
