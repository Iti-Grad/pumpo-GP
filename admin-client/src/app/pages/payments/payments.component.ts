import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { catchError, delay, map, of, startWith, switchMap } from 'rxjs';
import { PageEvent } from '@angular/material/paginator';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AdminApiService } from '../../core/services/admin-api.service';
import { Payment, PaymentsResult, PaymentStatus } from '../../core/models/admin.models';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ErrorAlertComponent } from '../../shared/components/error-alert/error-alert.component';
import { PaymentFiltersComponent } from './components/payment-filters/payment-filters.component';
import { PaymentsTableComponent } from './components/payments-table/payments-table.component';
import { PaymentDetailDialogComponent } from './components/payment-detail-dialog/payment-detail-dialog.component';

interface PaymentsVm {
  data:    PaymentsResult | null;
  loading: boolean;
  error:   string | null;
}

@Component({
  selector: 'app-payments',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PageHeaderComponent,
    ErrorAlertComponent,
    PaymentFiltersComponent,
    PaymentsTableComponent,
    MatDialogModule,
  ],
  templateUrl: './payments.component.html',
  styleUrl:    './payments.component.scss'
})
export class PaymentsComponent {
  private api = inject(AdminApiService);
  private dialog = inject(MatDialog);

  readonly params  = signal({ page: 1, limit: 10, status: '' as PaymentStatus | '' });
  private readonly refresh = signal(0);

  private readonly query = computed(() => ({ ...this.params(), _r: this.refresh() }));

  readonly vm = toSignal<PaymentsVm>(
    toObservable(this.query).pipe(
      switchMap(({ _r, ...p }) =>
        this.api.getPayments({ page: p.page, limit: p.limit, status: p.status || undefined }).pipe(
          map(data  => ({ data, loading: false, error: null } satisfies PaymentsVm)),
          startWith(  { data: null, loading: true,  error: null } satisfies PaymentsVm),
          catchError(() => of({ data: null, loading: false, error: 'Failed to load payments' } satisfies PaymentsVm))
        )
      ),
      delay(0)
    )
  );

  readonly payments   = computed(() => this.vm()?.data?.payments          ?? []);
  readonly totalItems = computed(() => this.vm()?.data?.pagination?.total ?? 0);

  setStatus(status: PaymentStatus | '') {
    this.params.update(p => ({ ...p, status, page: 1 }));
  }

  onPage(e: PageEvent) {
    this.params.update(p => ({ ...p, page: e.pageIndex + 1, limit: e.pageSize }));
  }

  onViewPayment(payment: Payment) {
    document.body.classList.add('dialog-open');
    this.dialog.open(PaymentDetailDialogComponent, {
      data: { paymentId: payment._id },
      panelClass:    'pumpo-dialog',
      backdropClass: 'pumpo-backdrop',
    }).afterClosed().subscribe(() => {
      document.body.classList.remove('dialog-open');
    });
  }
}
