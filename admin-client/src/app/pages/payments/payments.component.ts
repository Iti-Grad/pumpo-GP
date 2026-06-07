import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AdminApiService } from '../../core/services/admin-api.service';
import { PaymentsResult, PaymentStatus } from '../../core/models/admin.models';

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
    CommonModule, FormsModule, CurrencyPipe, DatePipe,
    MatTableModule, MatPaginatorModule, MatIconModule,
    MatButtonModule, MatFormFieldModule, MatSelectModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './payments.component.html',
  styleUrl:    './payments.component.scss'
})
export class PaymentsComponent {
  private api = inject(AdminApiService);

  // ── Query params (all in one signal) ──────────────────────────────────────────
  readonly params = signal({ page: 1, limit: 10, status: '' as PaymentStatus | '' });

  // Bumping this triggers a fresh fetch without changing other params (post-mutation reload)
  private readonly refresh = signal(0);

  // Combined query signal — vm reacts whenever this changes
  private readonly query = computed(() => ({ ...this.params(), _r: this.refresh() }));

  // ── Single vm signal (loading / error / data) ─────────────────────────────────
  readonly vm = toSignal<PaymentsVm>(
    toObservable(this.query).pipe(
      switchMap(({ _r, ...p }) =>
        this.api.getPayments({ page: p.page, limit: p.limit, status: p.status || undefined }).pipe(
          map(data  => ({ data, loading: false, error: null } satisfies PaymentsVm)),
          startWith(  { data: null, loading: true,  error: null } satisfies PaymentsVm),
          catchError(() => of({ data: null, loading: false, error: 'Failed to load payments' } satisfies PaymentsVm))
        )
      )
    )
  );

  // ── Convenience accessors ─────────────────────────────────────────────────────
  readonly payments   = computed(() => this.vm()?.data?.payments     ?? []);
  readonly totalItems = computed(() => this.vm()?.data?.pagination?.total ?? 0);

  readonly displayedColumns = ['user', 'coach', 'amount', 'status', 'date'];

  readonly statusOptions: Array<{ label: string; value: PaymentStatus | '' }> = [
    { label: 'All',       value: ''          },
    { label: 'Completed', value: 'completed' },
    { label: 'Pending',   value: 'pending'   },
    { label: 'Failed',    value: 'failed'    },
    { label: 'Refunded',  value: 'refunded'  },
  ];

  // ── Event handlers ────────────────────────────────────────────────────────────
  setStatus(status: PaymentStatus | '') {
    this.params.update(p => ({ ...p, status, page: 1 }));
  }

  onPage(e: PageEvent) {
    this.params.update(p => ({ ...p, page: e.pageIndex + 1, limit: e.pageSize }));
  }
}
