import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Inspections } from './inspections';
import { provideTranslateService } from '@ngx-translate/core';

describe('Inspections', () => {
  let component: Inspections;
  let fixture: ComponentFixture<Inspections>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Inspections],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(Inspections);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the inspections title', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('h2')?.textContent).toContain('fleet.inspections.title');
  });
});
