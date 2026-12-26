import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StatusBadge } from './status-badge';
import { provideTranslateService } from '@ngx-translate/core';

describe('StatusBadge', () => {
  let component: StatusBadge;
  let fixture: ComponentFixture<StatusBadge>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatusBadge],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(StatusBadge);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('status', 'ACTIVE');
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should use the success variant for an active status', async () => {
    fixture.componentRef.setInput('status', 'ACTIVE');
    await fixture.whenStable();

    expect(component.variant()).toBe('success');
  });

  it('should use the error variant for a rejected status', async () => {
    fixture.componentRef.setInput('status', 'ENTRY_REJECTED');
    await fixture.whenStable();

    expect(component.variant()).toBe('error');
  });

  it('should use the neutral variant for an unknown status', async () => {
    fixture.componentRef.setInput('status', 'UNKNOWN');
    await fixture.whenStable();

    expect(component.variant()).toBe('neutral');
  });
});
