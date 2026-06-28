import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoPipe } from '@jsverse/transloco';
import { SearchBoxComponent } from '../../../../shared/components/search-box/search-box.component';

@Component({
  selector: 'app-posts-filters',
  standalone: true,
  imports: [FormsModule, TranslocoPipe, SearchBoxComponent],
  template: `
    <div class="filters-bar">
      <app-search-box
        class="search-grow"
        placeholderKey="community.filters.search_placeholder"
        [value]="search()"
        (valueChange)="searchChange.emit($event)">
      </app-search-box>

      <input
        class="user-input"
        type="text"
        [placeholder]="'community.filters.user_placeholder' | transloco"
        [value]="userSearch()"
        (input)="userSearchChange.emit($any($event.target).value)"
      />

      <div class="vis-buttons">
        @for (v of visibilityKeys; track v.value) {
          <button
            class="vis-btn"
            [class.active]="(visibility() || 'all') === v.value"
            (click)="visibilityChange.emit(v.value)">
            {{ v.key | transloco }}
          </button>
        }
      </div>
    </div>
  `,
  styles: [`
    .filters-bar { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
    .search-grow { flex: 1; min-width: 200px; display: block; }

    .user-input {
      height: 48px; padding: 0 16px;
      background: var(--bg-paper); border: 1px solid var(--divider);
      border-radius: var(--radius-md); outline: none;
      color: var(--text-primary); font-family: var(--font-primary);
      font-size: 0.85rem; font-weight: 600; min-width: 200px;
      transition: border-color 0.2s;
      &::placeholder { color: var(--text-disabled); }
      &:focus { border-color: rgba(var(--accent-rgb), 0.4); }
    }

    .vis-buttons { display: flex; gap: 4px; flex-wrap: wrap; }

    .vis-btn {
      padding: 6px 14px;
      border-radius: var(--radius-sm);
      border: 1px solid rgba(var(--accent-rgb), 0.2);
      background: transparent;
      color: var(--text-secondary);
      font-family: var(--font-primary);
      font-size: 0.72rem; font-weight: 700;
      letter-spacing: 1.2px; text-transform: uppercase;
      cursor: pointer; transition: all 0.15s ease;

      &:hover {
        border-color: rgba(var(--accent-rgb), 0.5);
        color: var(--text-primary);
      }
      &.active {
        background: rgba(var(--accent-rgb), 0.12);
        border-color: var(--accent);
        color: var(--accent);
      }
    }
  `]
})
export class PostsFiltersComponent {
  search      = input<string>('');
  userSearch  = input<string>('');
  visibility  = input<string>('');

  searchChange      = output<string>();
  userSearchChange  = output<string>();
  visibilityChange  = output<string>();

  visibilityKeys = [
    { key: 'community.filters.visibility_all',     value: 'all'     },
    { key: 'community.filters.visibility_public',  value: 'public'  },
    { key: 'community.filters.visibility_private', value: 'private' },
  ];
}
