import { Component, input, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { SearchBoxComponent } from '../../../../shared/components/search-box/search-box.component';
import { RiskLevel } from '../../../../core/models/admin.models';

@Component({
  selector: 'app-analysis-filters',
  standalone: true,
  imports: [TranslocoPipe, SearchBoxComponent],
  template: `
    <div class="filters-bar">
      <app-search-box
        class="search-grow"
        placeholderKey="analytics.searchPlaceholder"
        [value]="search()"
        (valueChange)="searchChange.emit($event)">
      </app-search-box>

      <div class="risk-buttons">
        @for (r of riskKeys; track r.value) {
          <button
            class="risk-btn"
            [class.active]="riskLevel() === r.value"
            (click)="riskLevelChange.emit(r.value)">
            {{ r.key | transloco }}
          </button>
        }
      </div>
    </div>
  `,
  styles: [`
    .filters-bar { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; }
    .search-grow { flex: 1; min-width: 240px; display: block; }

    .risk-buttons {
      display: flex;
      gap: 4px;
      flex-wrap: wrap;
    }

    .risk-btn {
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
export class AnalysisFiltersComponent {
  search    = input<string>('');
  riskLevel = input<RiskLevel | ''>('');

  searchChange    = output<string>();
  riskLevelChange = output<RiskLevel | ''>();

  riskKeys: Array<{ key: string; value: RiskLevel | '' }> = [
    { key: 'analytics.riskFilter.all',    value: ''       },
    { key: 'analytics.riskFilter.low',    value: 'low'    },
    { key: 'analytics.riskFilter.medium', value: 'medium' },
    { key: 'analytics.riskFilter.high',   value: 'high'   },
  ];
}
