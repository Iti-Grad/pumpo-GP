import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, distinctUntilChanged, map, of, startWith, switchMap } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { PageEvent } from '@angular/material/paginator';
import { CommonModule } from '@angular/common';
import { TranslocoService } from '@jsverse/transloco';
import { AdminApiService } from '../../core/services/admin-api.service';
import { ConfirmDialogService } from '../../core/services/confirm-dialog.service';
import { PaginatedResult, User } from '../../core/models/admin.models';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ErrorAlertComponent } from '../../shared/components/error-alert/error-alert.component';
import { UserFiltersComponent } from './components/user-filters/user-filters.component';
import { UsersTableComponent } from './components/users-table/users-table.component';

// ── Restrict dialog ────────────────────────────────────────────────────────────
@Component({
  selector: 'app-restrict-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule],
  template: `
    <div class="dialog-inner">
      <h2 class="dialog-title">RESTRICT USER</h2>
      <p class="dialog-sub">Enter a reason for restricting <strong>{{ data.userName }}</strong>.</p>
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Restriction reason</mat-label>
        <textarea matInput [(ngModel)]="reason" rows="3"
          placeholder="e.g. Violation of terms of service"></textarea>
      </mat-form-field>
      <div class="dialog-actions">
        <button mat-button (click)="ref.close()">Cancel</button>
        <button mat-flat-button class="confirm-btn"
          (click)="ref.close(reason)" [disabled]="!reason.trim()">Confirm</button>
      </div>
    </div>
  `,
  styles: [`
    .dialog-inner   { padding: 8px; display: flex; flex-direction: column; gap: 16px; min-width: 360px; }
    .dialog-title   { margin: 0; font-size: 1rem; font-weight: 900; letter-spacing: 1.5px; color: var(--text-primary); }
    .dialog-sub     { margin: 0; font-size: 0.85rem; color: var(--text-secondary); }
    .full-width     { width: 100%; }
    .dialog-actions { display: flex; justify-content: flex-end; gap: 8px; }
    .confirm-btn    { background: var(--error) !important; color: #fff !important; }
  `]
})
export class RestrictDialogComponent {
  ref  = inject(MatDialogRef<RestrictDialogComponent>);
  data = inject<{ userName: string }>(MAT_DIALOG_DATA);
  reason = '';
}

// ── Users page (smart / orchestrator) ─────────────────────────────────────────
interface UsersVm {
  data:    PaginatedResult<User> | null;
  loading: boolean;
  error:   string | null;
}

@Component({
  selector: 'app-users',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PageHeaderComponent, ErrorAlertComponent,
    UserFiltersComponent, UsersTableComponent,
    MatSnackBarModule, MatDialogModule,
  ],
  templateUrl: './users.component.html',
  styleUrl:    './users.component.scss'
})
export class UsersComponent {
  private api      = inject(AdminApiService);
  private snack    = inject(MatSnackBar);
  private dialog   = inject(MatDialog);
  private confirm  = inject(ConfirmDialogService);
  private transloco = inject(TranslocoService);

  // ── Search debounced separately so pagination stays instant ───────────────────
  readonly searchQuery = signal('');
  private readonly debouncedSearch = toSignal(
    toObservable(this.searchQuery).pipe(debounceTime(400), distinctUntilChanged()),
    { initialValue: '' }
  );

  readonly filterParams = signal({ page: 1, limit: 10, role: '' });
  private readonly refresh = signal(0);

  private readonly query = computed(() => ({
    ...this.filterParams(),
    search: this.debouncedSearch(),
    _r: this.refresh(),
  }));

  readonly vm = toSignal<UsersVm>(
    toObservable(this.query).pipe(
      switchMap(({ _r, ...p }) =>
        this.api.getUsers({ page: p.page, limit: p.limit, role: p.role || undefined, search: p.search || undefined }).pipe(
          map(data  => ({ data, loading: false, error: null } satisfies UsersVm)),
          startWith(  { data: null, loading: true,  error: null } satisfies UsersVm),
          catchError(() => of({ data: null, loading: false, error: 'Failed to load users' } satisfies UsersVm))
        )
      )
    )
  );

  readonly users      = computed(() => this.vm()?.data?.docs      ?? []);
  readonly totalItems = computed(() => this.vm()?.data?.totalDocs ?? 0);

  // ── Filter events (from UserFiltersComponent) ─────────────────────────────────
  onSearch(v: string) { this.searchQuery.set(v); }

  onRole(role: string) {
    this.filterParams.update(p => ({ ...p, role: role === 'All' ? '' : role, page: 1 }));
  }

  onPage(e: PageEvent) {
    this.filterParams.update(p => ({ ...p, page: e.pageIndex + 1, limit: e.pageSize }));
  }

  // ── Action events (from UsersTableComponent) ──────────────────────────────────
  onRestrict(user: User) {
    if (user.isRestricted) {
      this.confirm.open({
        title:       this.transloco.translate('confirm.unrestrict.title'),
        message:     this.transloco.translate('confirm.unrestrict.message'),
        confirmText: this.transloco.translate('confirm.unrestrict.confirmBtn'),
        type: 'warning',
        icon: 'lock_open',
      }).subscribe(confirmed => {
        if (!confirmed) return;
        this.api.updateUserStatus(user._id, { isRestricted: false, restrictionReason: '' }).subscribe({
          next: () => { this.snack.open(`${user.fullName} unrestricted`, 'OK', { duration: 3000 }); this.refresh.update(v => v + 1); }
        });
      });
      return;
    }

    document.body.classList.add('dialog-open');
    this.dialog.open(RestrictDialogComponent, {
      data: { userName: user.fullName },
      panelClass:    'pumpo-dialog',
      backdropClass: 'pumpo-backdrop',
      disableClose:  true,
    }).afterClosed().subscribe((reason: string) => {
      document.body.classList.remove('dialog-open');
      if (!reason) return;
      this.api.updateUserStatus(user._id, { isRestricted: true, restrictionReason: reason }).subscribe({
        next: () => { this.snack.open(`${user.fullName} restricted`, 'OK', { duration: 3000 }); this.refresh.update(v => v + 1); }
      });
    });
  }

  onDelete(user: User) {
    this.confirm.open({
      title:       this.transloco.translate('confirm.delete.title'),
      message:     this.transloco.translate('confirm.delete.message'),
      confirmText: this.transloco.translate('confirm.delete.confirmBtn'),
      type: 'danger',
      icon: 'delete_forever',
    }).subscribe(confirmed => {
      if (!confirmed) return;
      this.api.updateUserStatus(user._id, { isDeleted: true }).subscribe({
        next: () => { this.snack.open(`${user.fullName} deleted`, 'OK', { duration: 3000 }); this.refresh.update(v => v + 1); }
      });
    });
  }
}
