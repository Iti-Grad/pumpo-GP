import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, distinctUntilChanged, map, of, startWith, switchMap } from 'rxjs';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { TranslocoService } from '@jsverse/transloco';
import { AdminApiService } from '../../core/services/admin-api.service';
import { ConfirmDialogService } from '../../core/services/confirm-dialog.service';
import { Coach, PaginatedResult } from '../../core/models/admin.models';
import { RestrictDialogComponent } from '../users/users.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ErrorAlertComponent } from '../../shared/components/error-alert/error-alert.component';
import { CoachFiltersComponent } from './components/coach-filters/coach-filters.component';
import { CoachesTableComponent } from './components/coaches-table/coaches-table.component';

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
