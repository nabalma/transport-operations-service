import { computed, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  imports: [TranslatePipe],
  selector: 'app-pagination',
  styleUrl: './pagination.scss',
  templateUrl: './pagination.html',
})
export class Pagination {
  readonly currentPage = input(1);
  readonly totalItems = input(0);
  readonly pageSize = input(20);
  readonly pageChange = output<number>();

  readonly totalPages = computed(() => {
    const size = this.pageSize();

    if (size <= 0) {
      return 1;
    }

    return Math.max(1, Math.ceil(this.totalItems() / size));
  });

  readonly canGoPrevious = computed(() => this.currentPage() > 1);

  readonly canGoNext = computed(() => this.currentPage() < this.totalPages());

  goToPrevious(): void {
    if (this.canGoPrevious()) {
      this.pageChange.emit(this.currentPage() - 1);
    }
  }

  goToNext(): void {
    if (this.canGoNext()) {
      this.pageChange.emit(this.currentPage() + 1);
    }
  }
}
