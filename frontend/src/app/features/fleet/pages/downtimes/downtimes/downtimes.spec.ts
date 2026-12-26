import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Downtimes } from './downtimes';
import { provideTranslateService } from '@ngx-translate/core';

describe('Downtimes', () => {
  let component: Downtimes;
  let fixture: ComponentFixture<Downtimes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Downtimes],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(Downtimes);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the downtimes title', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('h2')?.textContent).toContain('fleet.downtimes.title');
  });
});
