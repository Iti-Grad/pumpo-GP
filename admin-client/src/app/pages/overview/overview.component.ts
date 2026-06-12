import { Component, computed, inject } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, startWith } from 'rxjs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AdminApiService } from '../../core/services/admin-api.service';
import { AdminSummary } from '../../core/models/admin.models';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ErrorAlertComponent } from '../../shared/components/error-alert/error-alert.component';
import { RecentPaymentsTableComponent } from './components/recent-payments-table/recent-payments-table.component';
import { RecentUsersTableComponent } from './components/recent-users-table/recent-users-table.component';

interface SummaryVm {
  data:    AdminSummary | null;
  loading: boolean;
  error:   string | null;
}

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [
    CommonModule, CurrencyPipe, TranslocoPipe,
    MatProgressSpinnerModule,
    StatCardComponent,
    PageHeaderComponent,
    ErrorAlertComponent,
    RecentPaymentsTableComponent,
    RecentUsersTableComponent,
  ],
  templateUrl: './overview.component.html',
  styleUrl: './overview.component.scss'
})
export class OverviewComponent {
  private adminApi = inject(AdminApiService);

  readonly vm = toSignal<SummaryVm>(
    this.adminApi.getSummary().pipe(
      map(data  => ({ data, loading: false, error: null } satisfies SummaryVm)),
      startWith({ data: null, loading: true,  error: null } satisfies SummaryVm),
      catchError(err => of({
        data: null, loading: false,
        error: err.status === 401
          ? 'Unauthorized — Admin credentials required.'
          : 'Failed to connect to the backend.',
      } satisfies SummaryVm))
    )
  );

  readonly statCards = computed(() => {
    const s = this.vm()?.data?.stats;
    if (!s) return [];
    return [
      { titleKey: 'overview.totalRevenue',   value: s.totalRevenue,   icon: 'payments',       isCurrency: true  },
      { titleKey: 'overview.totalUsers',     value: s.totalUsers,     icon: 'people',         isCurrency: false },
      { titleKey: 'overview.activeCoaches',  value: s.totalCoaches,   icon: 'sports',         isCurrency: false },
      { titleKey: 'overview.activeAthletes', value: s.totalCustomers, icon: 'fitness_center', isCurrency: false },
    ];
  });

  readonly recentPayments = computed(() => this.vm()?.data?.recentActivity.payments ?? []);
  readonly recentUsers    = computed(() => this.vm()?.data?.recentActivity.users    ?? []);
}
