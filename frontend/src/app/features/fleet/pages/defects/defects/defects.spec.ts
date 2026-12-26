import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Defects } from './defects';
import { provideTranslateService } from '@ngx-translate/core';

describe('Defects', () => {
  let component: Defects;
  let fixture: ComponentFixture<Defects>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Defects],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(Defects);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the defects title', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('h2')?.textContent).toContain('fleet.defects.title');
  });
});
