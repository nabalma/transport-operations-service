import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Workspace } from './workspace';
import { provideTranslateService } from '@ngx-translate/core';

describe('Workspace', () => {
  let component: Workspace;
  let fixture: ComponentFixture<Workspace>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Workspace],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(Workspace);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('should display the workspace text', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('p')?.textContent).toContain('workspace.placeholder');
  });
});
