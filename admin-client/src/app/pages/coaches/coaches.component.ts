import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, distinctUntilChanged, map, of, startWith, switchMap } from 'rxjs';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AdminApiService } from '../../core/services/admin-api.service';
import { Coach, PaginatedResult } from '../../core/models/admin.models';
import { RestrictDialogComponent } from '../users/users.component';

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
    CommonModule, FormsModule, DatePipe, CurrencyPipe,
    MatTableModule, MatPaginatorModule, MatIconModule,
    MatButtonModule, MatInputModule, MatFormFieldModule,
    MatTooltipModule, MatProgressSpinnerModule,
    MatSnackBarModule, MatDialogModule,
  ],
  templateUrl: './coaches.component.html',
  styleUrl:    './coaches.component.scss'
})
export class CoachesComponent {
  private api    = inject(AdminApiService);
  private snack  = inject(MatSnackBar);
  private dialog = inject(MatDialog);

  // ── Search (debounced) ────────────────────────────────────────────────────────
  readonly searchQuery = signal('');
  private readonly debouncedSearch = toSignal(
    toObservable(this.searchQuery).pipe(debounceTime(400), distinctUntilChanged()),
    { initialValue: '' }
  );

  // ── Other params (page, limit) — immediate ────────────────────────────────────
  readonly filterParams = signal({ page: 1, limit: 10 });

  // Bumped after mutations
  private readonly refresh = signal(0);

  // ── Combined query ────────────────────────────────────────────────────────────
  private readonly query = computed(() => ({
    ...this.filterParams(),
    search: this.debouncedSearch(),
    _r: this.refresh(),
  }));

  // ── Single vm signal ──────────────────────────────────────────────────────────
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

  // ── Convenience accessors ─────────────────────────────────────────────────────
  readonly coaches    = computed(() => this.vm()?.data?.docs      ?? []);
  readonly totalItems = computed(() => this.vm()?.data?.totalDocs ?? 0);

  readonly displayedColumns = ['avatar', 'name', 'status', 'clients', 'revenue', 'adherence', 'joined', 'actions'];

  // ── Event handlers ────────────────────────────────────────────────────────────
  setSearch(v: string) { this.searchQuery.set(v); }

  onPage(e: PageEvent) {
    this.filterParams.update(p => ({ ...p, page: e.pageIndex + 1, limit: e.pageSize }));
  }

  // ── Mutations ─────────────────────────────────────────────────────────────────
  restrict(coach: Coach) {
    if (coach.isRestricted) {
      this.api.updateCoachStatus(coach._id, { isRestricted: false, restrictionReason: '' }).subscribe({
        next: () => {
          this.snack.open(`${coach.fullName} unrestricted`, 'OK', { duration: 3000 });
          this.refresh.update(v => v + 1);
        }
      });
      return;
    }

    this.dialog.open(RestrictDialogComponent, {
      data: { userName: coach.fullName },
      panelClass: 'pumpo-dialog',
    }).afterClosed().subscribe((reason: string) => {
      if (!reason) return;
      this.api.updateCoachStatus(coach._id, { isRestricted: true, restrictionReason: reason }).subscribe({
        next: () => {
          this.snack.open(`${coach.fullName} restricted`, 'OK', { duration: 3000 });
          this.refresh.update(v => v + 1);
        }
      });
    });
  }

  softDelete(coach: Coach) {
    if (!confirm(`Delete "${coach.fullName}"? This is reversible.`)) return;
    this.api.updateCoachStatus(coach._id, { isDeleted: true }).subscribe({
      next: () => {
        this.snack.open(`${coach.fullName} deleted`, 'OK', { duration: 3000 });
        this.refresh.update(v => v + 1);
      }
    });
  }

  initials(name: string) {
    return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  }

  adherenceColor(v: number): string {
    if (v >= 75) return '#4caf50';
    if (v >= 50) return '#ff9800';
    return '#f44336';
  }
}
