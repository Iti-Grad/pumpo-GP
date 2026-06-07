import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { PaymentStatus } from '../../../../core/models/admin.models';

@Component({
  selector: 'app-payment-filters',
  standalone: true,
  imports: [FormsModule, TranslocoPipe, MatFormFieldModule, MatSelectModule],
  template: `
    <div class="filters-bar">
      <mat-form-field appearance="outline" class="status-select">
        <mat-label>{{ 'payments.statusFilter' | transloco }}</mat-label>
        <mat-select [ngModel]="status()" (ngModelChange)="statusChange.emit($event)">
          @for (opt of statusKeys; track opt.value) {
            <mat-option [value]="opt.value">{{ opt.key | transloco }}</mat-option>
          }
        </mat-select>
      </mat-form-field>
    </div>
  `,
  styles: [`
    .filters-bar { display: flex; }
    .status-select {
      width: 180px;
      ::ng-deep .mat-mdc-form-field-subscript-wrapper { display: none; }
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
