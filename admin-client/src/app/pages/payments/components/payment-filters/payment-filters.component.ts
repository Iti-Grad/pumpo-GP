import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { PaymentStatus } from '../../../../core/models/admin.models';

@Component({
  selector: 'app-payment-filters',
  standalone: true,
  imports: [FormsModule, MatFormFieldModule, MatSelectModule],
  template: `
    <div class="filters-bar">
      <mat-form-field appearance="outline" class="status-select">
        <mat-label>Status</mat-label>
        <mat-select [ngModel]="status()" (ngModelChange)="statusChange.emit($event)">
          @for (opt of options; track opt.value) {
            <mat-option [value]="opt.value">{{ opt.label }}</mat-option>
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

  options: Array<{ label: string; value: PaymentStatus | '' }> = [
    { label: 'All',       value: ''          },
    { label: 'Completed', value: 'completed' },
    { label: 'Pending',   value: 'pending'   },
    { label: 'Failed',    value: 'failed'    },
    { label: 'Refunded',  value: 'refunded'  },
  ];
}
