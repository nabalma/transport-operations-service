import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Pagination } from './pagination';
import { provideTranslateService } from '@ngx-translate/core';

describe('Pagination', () => {
  let component: Pagination;
  let fixture: ComponentFixture<Pagination>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Pagination],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(Pagination);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate the total number of pages', () => {
    fixture.componentRef.setInput('totalItems', 42);
    fixture.componentRef.setInput('pageSize', 20);
    fixture.detectChanges();

    expect(component.totalPages()).toBe(3);
  });

  it('should emit the next page', () => {
    fixture.componentRef.setInput('currentPage', 1);
    fixture.componentRef.setInput('totalItems', 42);
    fixture.componentRef.setInput('pageSize', 20);
    fixture.detectChanges();

    const emitSpy = vi.spyOn(component.pageChange, 'emit');

    component.goToNext();

    expect(emitSpy).toHaveBeenCalledWith(2);
  });

  it('should emit the previous page', () => {
    fixture.componentRef.setInput('currentPage', 2);
    fixture.componentRef.setInput('totalItems', 42);
    fixture.componentRef.setInput('pageSize', 20);
    fixture.detectChanges();

    const emitSpy = vi.spyOn(component.pageChange, 'emit');

    component.goToPrevious();

    expect(emitSpy).toHaveBeenCalledWith(1);
  });

  it('should not emit a previous page from the first page', () => {
    fixture.componentRef.setInput('currentPage', 1);
    fixture.componentRef.setInput('totalItems', 42);
    fixture.componentRef.setInput('pageSize', 20);
    fixture.detectChanges();

    const emitSpy = vi.spyOn(component.pageChange, 'emit');

    component.goToPrevious();

    expect(emitSpy).not.toHaveBeenCalled();
  });

  it('should not emit a next page from the last page', () => {
    fixture.componentRef.setInput('currentPage', 3);
    fixture.componentRef.setInput('totalItems', 42);
    fixture.componentRef.setInput('pageSize', 20);
    fixture.detectChanges();

    const emitSpy = vi.spyOn(component.pageChange, 'emit');

    component.goToNext();

    expect(emitSpy).not.toHaveBeenCalled();
  });
});
