import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Availability } from './availability';
import { provideTranslateService } from '@ngx-translate/core';

describe('Availability', () => {
  let component: Availability;
  let fixture: ComponentFixture<Availability>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Availability],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(Availability);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the availability title', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('h2')?.textContent).toContain('fleet.availability.title');
  });
});
