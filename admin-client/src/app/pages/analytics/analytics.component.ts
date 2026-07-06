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
import { SAMPLE_ANALYSIS_STATS, SAMPLE_ANALYSES } from './sample-data';

interface AnalysesVm {
  data:     PaginatedResult<AiAnalysis> | null;
  loading:  boolean;
  error:    string | null;
  isSample: boolean;
}

interface StatsVm {
  data:     AnalysisStats | null;
  isSample: boolean;
}

const SAMPLE_ANALYSES_RESULT: PaginatedResult<AiAnalysis> = {
  docs: SAMPLE_ANALYSES,
  totalDocs: SAMPLE_ANALYSES.length,
  limit: 10,
  totalPages: 1,
  page: 1,
  hasPrevPage: false,
  hasNextPage: false,
  prevPage: null,
  nextPage: null,
};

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
  private readonly statsVm = toSignal(
    this.api.getAnalysisStats().pipe(
      map((data): StatsVm => ({ data, isSample: false })),
      catchError(() => of<StatsVm>({ data: SAMPLE_ANALYSIS_STATS, isSample: true }))
    ),
    { initialValue: { data: null, isSample: false } as StatsVm }
  );

  readonly statsIsSample = computed(() => this.statsVm().isSample);

  readonly statCards = computed(() => {
    const s = this.statsVm().data;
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
          map(data  => ({ data, loading: false, error: null, isSample: false } satisfies AnalysesVm)),
          startWith(  { data: null, loading: true,  error: null, isSample: false } satisfies AnalysesVm),
          catchError(() => of({
            data: SAMPLE_ANALYSES_RESULT,
            loading: false,
            error: 'Showing sample data — could not connect to the server.',
            isSample: true,
          } satisfies AnalysesVm))
        )
      )
    )
  );

  readonly analyses   = computed(() => this.vm()?.data?.docs      ?? []);
  readonly totalItems = computed(() => this.vm()?.data?.totalDocs ?? 0);

  /** Shown whenever EITHER the stats or the list had to fall back to sample data. */
  readonly sampleBannerMessage = computed(() => {
    if (this.vm()?.isSample || this.statsIsSample()) {
      return 'Showing sample data — could not connect to the server. Real analyses will appear once the connection is restored.';
    }
    return null;
  });

  onSearch(v: string) { this.searchQuery.set(v); }

  onRiskLevel(riskLevel: RiskLevel | '') {
    this.filterParams.update(p => ({ ...p, riskLevel, page: 1 }));
  }

  onPage(e: PageEvent) {
    this.filterParams.update(p => ({ ...p, page: e.pageIndex + 1, limit: e.pageSize }));
  }

  onViewAnalysis(analysis: AiAnalysis) {
    document.body.classList.add('dialog-open');
    // Sample rows aren't backed by a real record — pass the data straight through
    // instead of asking the dialog to (fruitlessly) fetch it by id.
    const dialogData = this.vm()?.isSample ? { analysis } : { analysisId: analysis._id };
    this.dialog.open(AnalysisDetailDialogComponent, {
      data: dialogData,
      panelClass:    'pumpo-dialog',
      backdropClass: 'pumpo-backdrop',
    }).afterClosed().subscribe(() => {
      document.body.classList.remove('dialog-open');
    });
  }
}
