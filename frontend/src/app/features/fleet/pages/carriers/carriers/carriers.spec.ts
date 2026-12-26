import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Carriers } from './carriers';
import { provideTranslateService } from '@ngx-translate/core';

describe('Carriers', () => {
  let component: Carriers;
  let fixture: ComponentFixture<Carriers>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Carriers],
      providers: [provideTranslateService()],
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

    expect(element.querySelector('h2')?.textContent).toContain('fleet.carriers.title');
  });
});
