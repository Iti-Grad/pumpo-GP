import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, distinctUntilChanged, map, of, startWith, switchMap } from 'rxjs';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PageEvent } from '@angular/material/paginator';
import { TranslocoPipe } from '@jsverse/transloco';
import { AdminApiService } from '../../core/services/admin-api.service';
import { AiAnalysis, AnalysisStats, PaginatedResult, RiskLevel } from '../../core/models/admin.models';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ErrorAlertComponent } from '../../shared/components/error-alert/error-alert.component';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { AnalysisFiltersComponent } from './components/analysis-filters/analysis-filters.component';
import { AnalysesTableComponent } from './components/analyses-table/analyses-table.component';
import { AnalysisDetailDialogComponent } from './components/analysis-detail-dialog/analysis-detail-dialog.component';

interface AnalysesVm {
  data:    PaginatedResult<AiAnalysis> | null;
  loading: boolean;
  error:   string | null;
}

@Component({
  selector: 'app-analytics',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, TranslocoPipe, MatDialogModule, MatProgressSpinnerModule,
    PageHeaderComponent, ErrorAlertComponent, StatCardComponent,
    AnalysisFiltersComponent, AnalysesTableComponent,
  ],
  templateUrl: './analytics.component.html',
  styleUrl: './analytics.component.scss',
})
export class AnalyticsComponent {
  private api    = inject(AdminApiService);
  private dialog = inject(MatDialog);

  // ── Stat cards ────────────────────────────────────────────────────────────────
  private readonly stats = toSignal<AnalysisStats | null>(
    this.api.getAnalysisStats().pipe(catchError(() => of(null))),
    { initialValue: null }
  );

  readonly statCards = computed(() => {
    const s = this.stats();
    if (!s) return [];
    return [
      { titleKey: 'analytics.stats.total',        value: s.totalAnalyses,               icon: 'analytics'      },
      { titleKey: 'analytics.stats.avgAdherence',  value: `${s.averageAdherence}%`,       icon: 'trending_up'    },
      { titleKey: 'analytics.stats.lowRisk',       value: s.riskBreakdown.low,            icon: 'check_circle'   },
      { titleKey: 'analytics.stats.highRisk',      value: s.riskBreakdown.high,           icon: 'report_problem' },
    ];
  });

  // ── Search / filters ──────────────────────────────────────────────────────────
  readonly searchQuery = signal('');
  private readonly debouncedSearch = toSignal(
    toObservable(this.searchQuery).pipe(debounceTime(400), distinctUntilChanged()),
    { initialValue: '' }
  );

  readonly filterParams = signal({ page: 1, limit: 10, riskLevel: '' as RiskLevel | '' });

  private readonly query = computed(() => ({
    ...this.filterParams(),
    search: this.debouncedSearch(),
  }));

  readonly vm = toSignal<AnalysesVm>(
    toObservable(this.query).pipe(
      switchMap(p =>
        this.api.getAllAnalyses({
          page: p.page, limit: p.limit,
          riskLevel: p.riskLevel || undefined,
          search: p.search || undefined,
        }).pipe(
          map(data  => ({ data, loading: false, error: null } satisfies AnalysesVm)),
          startWith(  { data: null, loading: true,  error: null } satisfies AnalysesVm),
          catchError(() => of({ data: null, loading: false, error: 'Failed to load analyses' } satisfies AnalysesVm))
        )
      )
    )
  );

  readonly analyses   = computed(() => this.vm()?.data?.docs      ?? []);
  readonly totalItems = computed(() => this.vm()?.data?.totalDocs ?? 0);

  onSearch(v: string) { this.searchQuery.set(v); }

  onRiskLevel(riskLevel: RiskLevel | '') {
    this.filterParams.update(p => ({ ...p, riskLevel, page: 1 }));
  }

  onPage(e: PageEvent) {
    this.filterParams.update(p => ({ ...p, page: e.pageIndex + 1, limit: e.pageSize }));
  }

  onViewAnalysis(analysis: AiAnalysis) {
    document.body.classList.add('dialog-open');
    this.dialog.open(AnalysisDetailDialogComponent, {
      data: { analysisId: analysis._id },
      panelClass:    'pumpo-dialog',
      backdropClass: 'pumpo-backdrop',
    }).afterClosed().subscribe(() => {
      document.body.classList.remove('dialog-open');
    });
  }
}
