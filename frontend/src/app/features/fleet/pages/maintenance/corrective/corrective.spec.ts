import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Corrective } from './corrective';
import { provideTranslateService } from '@ngx-translate/core';

describe('Corrective', () => {
  let component: Corrective;
  let fixture: ComponentFixture<Corrective>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Corrective],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(Corrective);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
