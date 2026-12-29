import { Component, input, output } from '@angular/core';
import { LucideSearch } from '@lucide/angular';

@Component({
  imports: [LucideSearch],
  selector: 'app-search-field',
  styleUrl: './search-field.scss',
  templateUrl: './search-field.html',
})
export class SearchField {
  readonly placeholder = input('');
  readonly value = input('');
  readonly valueChange = output<string>();
}
