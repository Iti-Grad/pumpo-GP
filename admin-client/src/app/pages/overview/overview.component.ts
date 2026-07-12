import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { catchError, delay, forkJoin, map, of, startWith, switchMap } from 'rxjs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AdminApiService } from '../../core/services/admin-api.service';
import { AdminSummary, RevenueDataPoint, GrowthDataPoint, StatPeriod } from '../../core/models/admin.models';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ErrorAlertComponent } from '../../shared/components/error-alert/error-alert.component';
import { RecentPaymentsTableComponent } from './components/recent-payments-table/recent-payments-table.component';
import { RecentUsersTableComponent } from './components/recent-users-table/recent-users-table.component';
import { RevenueChartComponent } from './components/revenue-chart/revenue-chart.component';
import { UserGrowthChartComponent } from './components/user-growth-chart/user-growth-chart.component';

interface SummaryVm {
  data:    AdminSummary | null;
  loading: boolean;
  error:   string | null;
}

interface ChartsVm {
  revenue: RevenueDataPoint[];
  growth:  GrowthDataPoint[];
  loading: boolean;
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
    RevenueChartComponent,
    UserGrowthChartComponent,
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
      } satisfies SummaryVm)),
      delay(0)
    )
  );

  readonly statCards = computed(() => {
    const s = this.vm()?.data?.stats;
    if (!s) return [];
    return [
      { titleKey: 'overview.totalRevenue',   value: s.totalRevenue,   icon: 'payments',       isCurrency: true,  link: '/payments', queryParams: undefined },
      { titleKey: 'overview.totalUsers',     value: s.totalUsers,     icon: 'people',         isCurrency: false, link: '/users',    queryParams: undefined },
      { titleKey: 'overview.activeCoaches',  value: s.totalCoaches,   icon: 'sports',         isCurrency: false, link: '/coaches',  queryParams: undefined },
      { titleKey: 'overview.activeAthletes', value: s.totalCustomers, icon: 'fitness_center', isCurrency: false, link: '/users',    queryParams: { role: 'Customer' } },
    ];
  });

  readonly recentPayments = computed(() => this.vm()?.data?.recentActivity.payments ?? []);
  readonly recentUsers    = computed(() => this.vm()?.data?.recentActivity.users    ?? []);

  // ── Analytics charts ──────────────────────────────────────────────────────────
  readonly periodOptions: Array<{ key: string; value: StatPeriod }> = [
    { key: 'overview.period.daily',   value: 'daily'   },
    { key: 'overview.period.weekly',  value: 'weekly'  },
    { key: 'overview.period.monthly', value: 'monthly' },
  ];

  readonly period = signal<StatPeriod>('monthly');

  private readonly chartsVm = toSignal(
    toObservable(this.period).pipe(
      switchMap(period =>
        forkJoin([this.adminApi.getRevenueStats(period), this.adminApi.getUserGrowthStats(period)]).pipe(
          map(([revenue, growth]) => ({ revenue, growth, loading: false } satisfies ChartsVm)),
          startWith({ revenue: [], growth: [], loading: true } satisfies ChartsVm),
          catchError(() => of({ revenue: [], growth: [], loading: false } satisfies ChartsVm))
        )
      ),
      delay(0)
    ),
    { initialValue: { revenue: [], growth: [], loading: true } satisfies ChartsVm }
  );

  readonly revenueData  = computed(() => this.chartsVm()?.revenue ?? []);
  readonly growthData   = computed(() => this.chartsVm()?.growth  ?? []);
  readonly chartsLoading = computed(() => this.chartsVm()?.loading ?? false);

  onPeriodChange(value: StatPeriod) {
    this.period.set(value);
  }
}
