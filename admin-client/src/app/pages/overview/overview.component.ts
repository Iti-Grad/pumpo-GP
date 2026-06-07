import { Component, computed, inject } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, startWith } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { AdminApiService } from '../../core/services/admin-api.service';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { AdminSummary } from '../../core/models/admin.models';

interface SummaryVm {
  data:    AdminSummary | null;
  loading: boolean;
  error:   string | null;
}

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [
    CommonModule, RouterModule, CurrencyPipe, DatePipe,
    MatIconModule, MatProgressSpinnerModule, MatTableModule, MatButtonModule,
    StatCardComponent,
  ],
  templateUrl: './overview.component.html',
  styleUrl: './overview.component.scss'
})
export class OverviewComponent {
  private adminApi = inject(AdminApiService);

  // Single signal — holds loading / error / data in one place.
  // startWith guarantees an immediate emission so the signal is never undefined.
  readonly vm = toSignal<SummaryVm>(
    this.adminApi.getSummary().pipe(
      map(data  => ({ data, loading: false, error: null } satisfies SummaryVm)),
      startWith({ data: null, loading: true, error: null } satisfies SummaryVm),
      catchError(err => of({
        data:    null,
        loading: false,
        error:   err.status === 401
          ? 'Unauthorized — Admin credentials required.'
          : 'Failed to connect to the backend.',
      } satisfies SummaryVm))
    )
  );

  // Derived computeds from the vm signal
  readonly statCards = computed(() => {
    const s = this.vm()?.data?.stats;
    if (!s) return [];
    return [
      { title: 'TOTAL REVENUE',   value: s.totalRevenue,   icon: 'payments',       isCurrency: true  },
      { title: 'TOTAL USERS',     value: s.totalUsers,     icon: 'people',         isCurrency: false },
      { title: 'ACTIVE COACHES',  value: s.totalCoaches,   icon: 'sports',         isCurrency: false },
      { title: 'ACTIVE ATHLETES', value: s.totalCustomers, icon: 'fitness_center', isCurrency: false },
    ];
  });

  readonly recentPayments = computed(() => this.vm()?.data?.recentActivity.payments ?? []);
  readonly recentUsers    = computed(() => this.vm()?.data?.recentActivity.users    ?? []);

  readonly paymentCols = ['user', 'amount', 'status', 'date'];
  readonly userCols    = ['name', 'role', 'email', 'joined'];
}
