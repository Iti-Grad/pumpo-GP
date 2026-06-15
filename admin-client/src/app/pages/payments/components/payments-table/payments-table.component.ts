import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Payment } from '../../../../core/models/admin.models';

@Component({
  selector: 'app-payments-table',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, CurrencyPipe, DatePipe, TranslocoPipe,
    MatTableModule, MatPaginatorModule, MatProgressSpinnerModule,
  ],
  templateUrl: './payments-table.component.html',
  styleUrl:    './payments-table.component.scss'
})
export class PaymentsTableComponent {
  payments   = input.required<Payment[]>();
  loading    = input<boolean>(false);
  totalItems = input<number>(0);
  pageIndex  = input<number>(0);
  pageSize   = input<number>(10);

  pageChange = output<PageEvent>();

  readonly cols = ['user', 'coach', 'amount', 'status', 'date'];
  readonly pageSizeOptions = [10, 25, 50];

  onPageSize(size: number): void {
    this.pageChange.emit({ pageIndex: 0, pageSize: size, length: this.totalItems() });
  }
}
