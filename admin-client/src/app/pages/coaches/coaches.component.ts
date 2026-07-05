import { Component, OnInit, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, distinctUntilChanged, map, of, startWith, switchMap } from 'rxjs';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { PageEvent } from '@angular/material/paginator';
import { TranslocoService } from '@jsverse/transloco';
import { AdminApiService } from '../../core/services/admin-api.service';
import { ConfirmDialogService } from '../../core/services/confirm-dialog.service';
import { Coach, PaginatedResult } from '../../core/models/admin.models';
import { RestrictDialogComponent, DIALOG_BUTTON_STYLES } from '../users/users.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ErrorAlertComponent } from '../../shared/components/error-alert/error-alert.component';
import { CoachFiltersComponent } from './components/coach-filters/coach-filters.component';
import { CoachesTableComponent } from './components/coaches-table/coaches-table.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { UserAvatarComponent } from '../../shared/components/user-avatar/user-avatar.component';

// ── Coach Detail Dialog ────────────────────────────────────────────────────────
@Component({
  selector: 'app-coach-detail-dialog',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe, DecimalPipe, MatButtonModule, MatDialogModule, MatProgressSpinnerModule, StatusBadgeComponent, UserAvatarComponent],
  template: `
    @if (loading()) {
      <div class="dialog-loading"><mat-spinner diameter="32"></mat-spinner></div>
    } @else {
      @if (error()) {
        <div class="dialog-inner">
          <p class="dialog-error">{{ error() }}</p>
          <div class="dialog-actions"><button mat-stroked-button class="cancel-btn" (click)="ref.close()">Close</button></div>
        </div>
      }
      @if (coach(); as c) {
        <div class="dialog-inner">
          <div class="coach-header">
            <app-user-avatar [name]="c.fullName" type="coach" />
            <div class="coach-info">
              <h2 class="dialog-title">{{ c.fullName }}</h2>
              <p class="dialog-email">{{ c.email }}</p>
            </div>
          </div>
          <div class="coach-status-row">
            <app-status-badge
              [isDeleted]="c.isDeleted"
              [isRestricted]="c.isRestricted"
              [restrictionReason]="c.restrictionReason ?? ''">
            </app-status-badge>
          </div>
          <div class="stats-grid">
            <div class="stat-box">
              <span class="stat-label">CLIENTS</span>
              <span class="stat-value">{{ c.clientCount }}</span>
            </div>
            <div class="stat-box">
              <span class="stat-label">REVENUE</span>
              <span class="stat-value accent">{{ c.totalRevenue | currency:'USD':'symbol':'1.0-0' }}</span>
            </div>
            <div class="stat-box">
              <span class="stat-label">ADHERENCE</span>
              <span class="stat-value" [style.color]="adherenceColor(c.averageAdherence)">{{ c.averageAdherence | number:'1.0-1' }}%</span>
            </div>
          </div>
          <p class="dialog-sub">Joined {{ c.createdAt | date:'MMM d, y' }}</p>
          <div class="dialog-actions">
            <button mat-stroked-button class="cancel-btn" (click)="ref.close()">Close</button>
          </div>
        </div>
      }
    }
  `,
  styles: [`
    .dialog-loading    { display: flex; align-items: center; justify-content: center; min-width: 380px; min-height: 220px; }
    .dialog-inner      { padding: 28px; display: flex; flex-direction: column; gap: 20px; min-width: 380px; }
    .dialog-error      { color: var(--error); font-size: 0.85rem; margin: 0; }
    .coach-header      { display: flex; align-items: center; gap: 16px; }
    .coach-info        { display: flex; flex-direction: column; gap: 4px; }
    .dialog-title      { margin: 0; font-size: 1rem; font-weight: 900; letter-spacing: 1.5px; color: var(--text-primary); }
    .dialog-email      { margin: 0; font-size: 0.78rem; color: var(--text-secondary); }
    .coach-status-row  { display: flex; align-items: center; }
    .stats-grid        { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
    .stat-box          { background: rgba(var(--accent-rgb), 0.04); border: 1px solid var(--divider); border-radius: 8px; padding: 14px; display: flex; flex-direction: column; gap: 6px; }
    .stat-label        { font-size: 0.6rem; font-weight: 800; letter-spacing: 2px; color: var(--text-disabled); text-transform: uppercase; }
    .stat-value        { font-size: 1.1rem; font-weight: 900; color: var(--text-primary); }
    .stat-value.accent { color: var(--accent); }
    .dialog-sub        { margin: 0; font-size: 0.78rem; color: var(--text-secondary); }
    .dialog-actions    { display: flex; justify-content: flex-end; margin-top: 4px; }
    ${DIALOG_BUTTON_STYLES}
  `]
})
export class CoachDetailDialogComponent implements OnInit {
  ref  = inject(MatDialogRef<CoachDetailDialogComponent>);
  data = inject<{ coachId: string }>(MAT_DIALOG_DATA);
  private api = inject(AdminApiService);

  readonly coach   = signal<Coach | null>(null);
  readonly loading = signal(true);
  readonly error   = signal<string | null>(null);

  ngOnInit(): void {
    this.api.getCoachById(this.data.coachId).subscribe({
      next: c => { this.coach.set(c); this.loading.set(false); },
      error: () => { this.error.set('Failed to load coach details'); this.loading.set(false); },
    });
  }

  adherenceColor(v: number): string {
    if (v >= 75) return 'var(--success)';
    if (v >= 50) return 'var(--warning)';
    return 'var(--error)';
  }
}

// ── Coaches page (smart / orchestrator) ───────────────────────────────────────
interface CoachesVm {
  data:    PaginatedResult<Coach> | null;
  loading: boolean;
  error:   string | null;
}

@Component({
  selector: 'app-coaches',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PageHeaderComponent, ErrorAlertComponent,
    CoachFiltersComponent, CoachesTableComponent,
    MatSnackBarModule, MatDialogModule,
  ],
  templateUrl: './coaches.component.html',
  styleUrl:    './coaches.component.scss'
})
export class CoachesComponent {
  private api       = inject(AdminApiService);
  private snack     = inject(MatSnackBar);
  private dialog    = inject(MatDialog);
  private confirm   = inject(ConfirmDialogService);
  private transloco = inject(TranslocoService);

  readonly searchQuery = signal('');
  private readonly debouncedSearch = toSignal(
    toObservable(this.searchQuery).pipe(debounceTime(400), distinctUntilChanged()),
    { initialValue: '' }
  );

  readonly filterParams = signal({ page: 1, limit: 10 });
  private readonly refresh = signal(0);

  private readonly query = computed(() => ({
    ...this.filterParams(),
    search: this.debouncedSearch(),
    _r: this.refresh(),
  }));

  readonly vm = toSignal<CoachesVm>(
    toObservable(this.query).pipe(
      switchMap(({ _r, ...p }) =>
        this.api.getCoaches({ page: p.page, limit: p.limit, search: p.search || undefined }).pipe(
          map(data  => ({ data, loading: false, error: null } satisfies CoachesVm)),
          startWith(  { data: null, loading: true,  error: null } satisfies CoachesVm),
          catchError(() => of({ data: null, loading: false, error: 'Failed to load coaches' } satisfies CoachesVm))
        )
      )
    )
  );

  readonly coaches    = computed(() => this.vm()?.data?.docs      ?? []);
  readonly totalItems = computed(() => this.vm()?.data?.totalDocs ?? 0);

  onSearch(v: string) { this.searchQuery.set(v); }

  onPage(e: PageEvent) {
    this.filterParams.update(p => ({ ...p, page: e.pageIndex + 1, limit: e.pageSize }));
  }

  onRestrict(coach: Coach) {
    if (coach.isRestricted) {
      this.confirm.open({
        title:       this.transloco.translate('confirm.unrestrict.title'),
        message:     this.transloco.translate('confirm.unrestrict.message'),
        confirmText: this.transloco.translate('confirm.unrestrict.confirmBtn'),
        type: 'warning',
        icon: 'lock_open',
      }).subscribe(confirmed => {
        if (!confirmed) return;
        this.api.updateCoachStatus(coach._id, { isRestricted: false, restrictionReason: '' }).subscribe({
          next: () => { this.snack.open(`${coach.fullName} unrestricted`, 'OK', { duration: 3000 }); this.refresh.update(v => v + 1); }
        });
      });
      return;
    }

    document.body.classList.add('dialog-open');
    this.dialog.open(RestrictDialogComponent, {
      data: { userName: coach.fullName },
      panelClass:    'pumpo-dialog',
      backdropClass: 'pumpo-backdrop',
      disableClose:  true,
    }).afterClosed().subscribe((reason: string) => {
      document.body.classList.remove('dialog-open');
      if (!reason) return;
      this.api.updateCoachStatus(coach._id, { isRestricted: true, restrictionReason: reason }).subscribe({
        next: () => { this.snack.open(`${coach.fullName} restricted`, 'OK', { duration: 3000 }); this.refresh.update(v => v + 1); }
      });
    });
  }

  onViewCoach(coach: Coach) {
    document.body.classList.add('dialog-open');
    this.dialog.open(CoachDetailDialogComponent, {
      data: { coachId: coach._id },
      panelClass:    'pumpo-dialog',
      backdropClass: 'pumpo-backdrop',
    }).afterClosed().subscribe(() => {
      document.body.classList.remove('dialog-open');
    });
  }

  onDelete(coach: Coach) {
    this.confirm.open({
      title:       this.transloco.translate('confirm.delete.title'),
      message:     this.transloco.translate('confirm.delete.message'),
      confirmText: this.transloco.translate('confirm.delete.confirmBtn'),
      type: 'danger',
      icon: 'delete_forever',
    }).subscribe(confirmed => {
      if (!confirmed) return;
      this.api.updateCoachStatus(coach._id, { isDeleted: true }).subscribe({
        next: () => { this.snack.open(`${coach.fullName} deleted`, 'OK', { duration: 3000 }); this.refresh.update(v => v + 1); }
      });
    });
  }
}
