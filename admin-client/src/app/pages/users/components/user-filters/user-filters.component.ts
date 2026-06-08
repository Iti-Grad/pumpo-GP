import { Component, input, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { SearchBoxComponent } from '../../../../shared/components/search-box/search-box.component';

@Component({
  selector: 'app-user-filters',
  standalone: true,
  imports: [TranslocoPipe, SearchBoxComponent],
  template: `
    <div class="filters-bar">
      <app-search-box
        class="search-grow"
        placeholderKey="users.searchPlaceholder"
        [value]="search()"
        (valueChange)="searchChange.emit($event)">
      </app-search-box>

      <div class="role-buttons">
        @for (r of roleKeys; track r.value) {
          <button
            class="role-btn"
            [class.active]="(role() || 'All') === r.value"
            (click)="roleChange.emit(r.value)">
            {{ r.key | transloco }}
          </button>
        }
      </div>
    </div>
  `,
  styles: [`
    .filters-bar { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; }
    .search-grow { flex: 1; min-width: 240px; display: block; }

    .role-buttons {
      display: flex;
      gap: 4px;
      flex-wrap: wrap;
    }

    .role-btn {
      padding: 6px 14px;
      border-radius: var(--radius-sm);
      border: 1px solid rgba(var(--accent-rgb), 0.2);
      background: transparent;
      color: var(--text-secondary);
      font-family: var(--font-primary);
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 1.2px;
      text-transform: uppercase;
      cursor: pointer;
      transition: all 0.15s ease;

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
export class UserFiltersComponent {
  search = input<string>('');
  role   = input<string>('');

  searchChange = output<string>();
  roleChange   = output<string>();

  roleKeys = [
    { key: 'role.all',      value: 'All'      },
    { key: 'role.customer', value: 'Customer' },
    { key: 'role.coach',    value: 'Coach'    },
    { key: 'role.admin',    value: 'Admin'    },
  ];
}
