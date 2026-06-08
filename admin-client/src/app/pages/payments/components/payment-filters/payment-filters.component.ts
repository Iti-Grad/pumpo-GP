import { Component, input, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { PaymentStatus } from '../../../../core/models/admin.models';

@Component({
  selector: 'app-payment-filters',
  standalone: true,
  imports: [TranslocoPipe],
  template: `
    <div class="filters-bar">
      <div class="status-buttons">
        @for (opt of statusKeys; track opt.value) {
          <button
            class="status-btn"
            [class.active]="status() === opt.value"
            (click)="statusChange.emit(opt.value)">
            {{ opt.key | transloco }}
          </button>
        }
      </div>
    </div>
  `,
  styles: [`
    .filters-bar { display: flex; }

    .status-buttons {
      display: flex;
      gap: 4px;
      flex-wrap: wrap;
    }

    .status-btn {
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
export class PaymentFiltersComponent {
  status       = input<PaymentStatus | ''>('');
  statusChange = output<PaymentStatus | ''>();

  statusKeys: Array<{ key: string; value: PaymentStatus | '' }> = [
    { key: 'paymentStatus.all',       value: ''          },
    { key: 'paymentStatus.completed', value: 'completed' },
    { key: 'paymentStatus.pending',   value: 'pending'   },
    { key: 'paymentStatus.failed',    value: 'failed'    },
    { key: 'paymentStatus.refunded',  value: 'refunded'  },
  ];
}
