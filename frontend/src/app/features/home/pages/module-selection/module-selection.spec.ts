import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModuleSelection } from './module-selection';

describe('ModuleSelection', () => {
  let component: ModuleSelection;
  let fixture: ComponentFixture<ModuleSelection>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModuleSelection],
    }).compileComponents();

    fixture = TestBed.createComponent(ModuleSelection);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
