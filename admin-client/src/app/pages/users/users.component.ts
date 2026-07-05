import { Component, OnInit, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, distinctUntilChanged, map, of, startWith, switchMap } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PageEvent } from '@angular/material/paginator';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { AdminApiService } from '../../core/services/admin-api.service';
import { ConfirmDialogService } from '../../core/services/confirm-dialog.service';
import { PaginatedResult, User } from '../../core/models/admin.models';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ErrorAlertComponent } from '../../shared/components/error-alert/error-alert.component';
import { UserFiltersComponent } from './components/user-filters/user-filters.component';
import { UsersTableComponent } from './components/users-table/users-table.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { RoleBadgeComponent } from '../../shared/components/role-badge/role-badge.component';
import { UserAvatarComponent } from '../../shared/components/user-avatar/user-avatar.component';

// ── Shared dialog button styles (matches app-confirm-dialog's look) ────────────
// Exported so other admin-detail dialogs (e.g. CoachDetailDialogComponent) stay visually consistent.
export const DIALOG_BUTTON_STYLES = `
  .cancel-btn {
    font-size: 0.72rem !important;
    font-weight: 700 !important;
    letter-spacing: 1px !important;
    font-family: var(--font-primary) !important;
    color: var(--text-secondary) !important;
    border-color: var(--border-color) !important;
    border-radius: 6px !important;
    padding: 0 20px !important;
    height: 36px !important;

    &:hover {
      color: var(--text-primary) !important;
      border-color: var(--text-secondary) !important;
      background: rgba(255, 255, 255, 0.04) !important;
    }
  }

  .confirm-btn {
    font-size: 0.72rem !important;
    font-weight: 700 !important;
    letter-spacing: 1px !important;
    font-family: var(--font-primary) !important;
    border-radius: 6px !important;
    padding: 0 20px !important;
    height: 36px !important;
    background-color: var(--error) !important;
    color: #fff !important;

    &:hover:not(:disabled) { background-color: #d32f2f !important; }

    &:disabled {
      background-color: var(--bg-input) !important;
      color: var(--text-disabled) !important;
      opacity: 0.6;
    }
  }
`;

// ── User Detail Dialog ─────────────────────────────────────────────────────────
@Component({
  selector: 'app-user-detail-dialog',
  standalone: true,
  imports: [
    CommonModule, DatePipe, MatButtonModule, MatDialogModule, MatProgressSpinnerModule,
    StatusBadgeComponent, RoleBadgeComponent, UserAvatarComponent,
  ],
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
      @if (user(); as u) {
        <div class="dialog-inner">
          <div class="user-header">
            <app-user-avatar [name]="u.fullName" [type]="u.role === 'Coach' ? 'coach' : 'user'" />
            <div class="user-info">
              <h2 class="dialog-title">{{ u.fullName }}</h2>
              <p class="dialog-email">{{ u.email }}</p>
            </div>
          </div>
          <div class="user-status-row">
            <app-status-badge
              [isDeleted]="u.isDeleted"
              [isRestricted]="u.isRestricted"
              [restrictionReason]="u.restrictionReason ?? ''">
            </app-status-badge>
            <app-role-badge [role]="u.role" />
          </div>
          <div class="detail-grid">
            <div class="detail-row"><span class="detail-label">Username</span><span class="detail-value">{{ u.username }}</span></div>
            <div class="detail-row"><span class="detail-label">Phone</span><span class="detail-value">{{ u.phoneNumber || '—' }}</span></div>
            <div class="detail-row"><span class="detail-label">Email verified</span><span class="detail-value">{{ u.isEmailVerified ? 'Yes' : 'No' }}</span></div>
            @if (u.coachId) {
              <div class="detail-row"><span class="detail-label">Coach</span><span class="detail-value">{{ u.coachId.fullName }}</span></div>
            }
          </div>
          <p class="dialog-sub">Joined {{ u.createdAt | date:'MMM d, y' }}</p>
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
    .user-header       { display: flex; align-items: center; gap: 16px; }
    .user-info         { display: flex; flex-direction: column; gap: 4px; }
    .dialog-title      { margin: 0; font-size: 1rem; font-weight: 900; letter-spacing: 1.5px; color: var(--text-primary); }
    .dialog-email      { margin: 0; font-size: 0.78rem; color: var(--text-secondary); }
    .user-status-row   { display: flex; align-items: center; gap: 8px; }
    .detail-grid       { display: flex; flex-direction: column; gap: 10px; background: rgba(var(--accent-rgb), 0.04); border: 1px solid var(--divider); border-radius: 8px; padding: 16px; }
    .detail-row        { display: flex; justify-content: space-between; gap: 16px; font-size: 0.8rem; }
    .detail-label      { color: var(--text-disabled); font-weight: 700; letter-spacing: 0.5px; }
    .detail-value      { color: var(--text-primary); font-weight: 600; text-align: right; }
    .dialog-sub        { margin: 0; font-size: 0.78rem; color: var(--text-secondary); }
    .dialog-actions    { display: flex; justify-content: flex-end; margin-top: 4px; }
    ${DIALOG_BUTTON_STYLES}
  `]
})
export class UserDetailDialogComponent implements OnInit {
  ref  = inject(MatDialogRef<UserDetailDialogComponent>);
  data = inject<{ userId: string }>(MAT_DIALOG_DATA);
  private api = inject(AdminApiService);

  readonly user    = signal<User | null>(null);
  readonly loading = signal(true);
  readonly error   = signal<string | null>(null);

  ngOnInit(): void {
    this.api.getUserById(this.data.userId).subscribe({
      next: u => { this.user.set(u); this.loading.set(false); },
      error: () => { this.error.set('Failed to load user details'); this.loading.set(false); },
    });
  }
}

// ── Restrict dialog ────────────────────────────────────────────────────────────
@Component({
  selector: 'app-restrict-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule],
  template: `
    <div class="dialog-inner">
      <h2 class="dialog-title">RESTRICT USER</h2>
      <p class="dialog-sub">Enter a reason for restricting <strong>{{ data.userName }}</strong>.</p>
      <mat-form-field appearance="outline" class="full-width" floatLabel="always">
        <textarea matInput [(ngModel)]="reason" rows="3"
          placeholder="e.g. Violation of terms of service"></textarea>
      </mat-form-field>
      <div class="dialog-actions">
        <button mat-stroked-button class="cancel-btn" (click)="ref.close()">Cancel</button>
        <button mat-flat-button class="confirm-btn"
          (click)="ref.close(reason)" [disabled]="!reason.trim()">Confirm</button>
      </div>
    </div>
  `,
  styles: [`
    .dialog-inner   { padding: 28px; display: flex; flex-direction: column; gap: 20px; min-width: 380px; }
    .dialog-title   { margin: 0; font-size: 1rem; font-weight: 900; letter-spacing: 1.5px; color: var(--text-primary); }
    .dialog-sub     { margin: 0; font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5; }
    .full-width     { width: 100%; }

    .full-width textarea {
      min-height: 80px;
      font-family: var(--font-primary);
      font-size: 0.85rem;
      line-height: 1.5;
      resize: vertical;
    }

    .dialog-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 4px; }
    ${DIALOG_BUTTON_STYLES}
  `]
})
export class RestrictDialogComponent {
  ref  = inject(MatDialogRef<RestrictDialogComponent>);
  data = inject<{ userName: string }>(MAT_DIALOG_DATA);
  reason = '';
}

// ── Hard delete dialog ─────────────────────────────────────────────────────────
@Component({
  selector: 'app-hard-delete-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatIconModule],
  template: `
    <div class="dialog-inner">
      <div class="warning-icon"><mat-icon>delete_forever</mat-icon></div>
      <h2 class="dialog-title">PERMANENTLY DELETE USER</h2>
      <p class="dialog-sub">
        This will <strong>permanently erase</strong> <strong>{{ data.userName }}</strong>'s account,
        profile, posts, comments, payments, and activity history. This action cannot be undone.
      </p>
      <p class="dialog-sub">
        Type <strong>{{ data.username }}</strong> to confirm.
      </p>
      <mat-form-field appearance="outline" class="full-width">
        <input matInput [(ngModel)]="typed" autocomplete="off" placeholder="{{ data.username }}" />
      </mat-form-field>
      <div class="dialog-actions">
        <button mat-stroked-button class="cancel-btn" (click)="ref.close()">Cancel</button>
        <button mat-flat-button class="confirm-btn"
          (click)="ref.close(typed)" [disabled]="typed !== data.username">Delete permanently</button>
      </div>
    </div>
  `,
  styles: [`
    .dialog-inner   { padding: 28px; display: flex; flex-direction: column; gap: 16px; min-width: 400px; }
    .warning-icon   {
      width: 48px; height: 48px; border-radius: 12px;
      background: rgba(244, 67, 54, 0.1); border: 1px solid rgba(244, 67, 54, 0.25);
      display: flex; align-items: center; justify-content: center;
      mat-icon { color: var(--error); font-size: 1.4rem; width: 1.4rem; height: 1.4rem; }
    }
    .dialog-title   { margin: 0; font-size: 1rem; font-weight: 900; letter-spacing: 1.5px; color: var(--text-primary); }
    .dialog-sub     { margin: 0; font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5; }
    .full-width     { width: 100%; }
    .dialog-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 4px; }
    ${DIALOG_BUTTON_STYLES}
  `]
})
export class HardDeleteDialogComponent {
  ref  = inject(MatDialogRef<HardDeleteDialogComponent>);
  data = inject<{ userName: string; username: string }>(MAT_DIALOG_DATA);
  typed = '';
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
  private route    = inject(ActivatedRoute);

  // ── Search debounced separately so pagination stays instant ───────────────────
  readonly searchQuery = signal('');
  private readonly debouncedSearch = toSignal(
    toObservable(this.searchQuery).pipe(debounceTime(400), distinctUntilChanged()),
    { initialValue: '' }
  );

  // Deep-linked from the overview page's stat cards (e.g. ?role=Customer).
  readonly filterParams = signal({ page: 1, limit: 10, role: this.route.snapshot.queryParamMap.get('role') ?? '' });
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
  onViewUser(user: User) {
    document.body.classList.add('dialog-open');
    this.dialog.open(UserDetailDialogComponent, {
      data: { userId: user._id },
      panelClass:    'pumpo-dialog',
      backdropClass: 'pumpo-backdrop',
    }).afterClosed().subscribe(() => {
      document.body.classList.remove('dialog-open');
    });
  }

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

  onHardDelete(user: User) {
    document.body.classList.add('dialog-open');
    this.dialog.open(HardDeleteDialogComponent, {
      data: { userName: user.fullName, username: user.username },
      panelClass:    'pumpo-dialog',
      backdropClass: 'pumpo-backdrop',
      disableClose:  true,
    }).afterClosed().subscribe((typed: string) => {
      document.body.classList.remove('dialog-open');
      if (typed !== user.username) return;
      this.api.hardDeleteUser(user._id, typed).subscribe({
        next: () => { this.snack.open(`${user.fullName} permanently deleted`, 'OK', { duration: 3000 }); this.refresh.update(v => v + 1); },
        error: (err) => { this.snack.open(err.error?.message ?? 'Failed to delete user', 'OK', { duration: 4000 }); }
      });
    });
  }
}
