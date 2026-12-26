import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Memberships } from './memberships';
import { provideTranslateService } from '@ngx-translate/core';

describe('Memberships', () => {
  let component: Memberships;
  let fixture: ComponentFixture<Memberships>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Memberships],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(Memberships);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('should display the memberships title', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('h2')?.textContent).toContain('fleet.memberships.title');
  });
});
