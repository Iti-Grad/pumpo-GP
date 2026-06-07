import { Component, input, output } from '@angular/core';
import { SearchBoxComponent } from '../../../../shared/components/search-box/search-box.component';

@Component({
  selector: 'app-coach-filters',
  standalone: true,
  imports: [SearchBoxComponent],
  template: `
    <div class="filters-bar">
      <app-search-box
        class="search-grow"
        placeholder="Search by name, email or username..."
        [value]="search()"
        (valueChange)="searchChange.emit($event)">
      </app-search-box>
    </div>
  `,
  styles: [`
    .filters-bar { display: flex; }
    .search-grow { flex: 1; max-width: 480px; display: block; }
  `]
})
export class CoachFiltersComponent {
  search       = input<string>('');
  searchChange = output<string>();
}
