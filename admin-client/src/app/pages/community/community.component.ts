import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, distinctUntilChanged, map, of, startWith, switchMap } from 'rxjs';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { TranslocoService } from '@jsverse/transloco';
import { AdminApiService } from '../../core/services/admin-api.service';
import { ConfirmDialogService } from '../../core/services/confirm-dialog.service';
import { PaginatedResult, Post } from '../../core/models/admin.models';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ErrorAlertComponent } from '../../shared/components/error-alert/error-alert.component';
import { PostsFiltersComponent } from './components/posts-filters/posts-filters.component';
import { PostsTableComponent } from './components/posts-table/posts-table.component';
import { PostDetailDialogComponent } from './components/post-detail-dialog/post-detail-dialog.component';

interface CommunityVm {
  data:    PaginatedResult<Post> | null;
  loading: boolean;
  error:   string | null;
}

@Component({
  selector: 'app-community',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PageHeaderComponent, ErrorAlertComponent,
    PostsFiltersComponent, PostsTableComponent,
    MatSnackBarModule, MatDialogModule,
  ],
  templateUrl: './community.component.html',
  styleUrl:    './community.component.scss',
})
export class CommunityComponent {
  private api       = inject(AdminApiService);
  private snack     = inject(MatSnackBar);
  private dialog    = inject(MatDialog);
  private confirm   = inject(ConfirmDialogService);
  private transloco = inject(TranslocoService);

  // ── Filter state — both text inputs are debounced separately ─────────────
  readonly searchQuery      = signal('');
  readonly userSearchQuery  = signal('');

  private readonly debouncedSearch = toSignal(
    toObservable(this.searchQuery).pipe(debounceTime(400), distinctUntilChanged()),
    { initialValue: '' }
  );
  private readonly debouncedUserSearch = toSignal(
    toObservable(this.userSearchQuery).pipe(debounceTime(400), distinctUntilChanged()),
    { initialValue: '' }
  );

  readonly filterParams = signal({ page: 1, limit: 10, visibility: '' });
  private readonly refresh = signal(0);

  private readonly query = computed(() => ({
    ...this.filterParams(),
    search:     this.debouncedSearch(),
    userSearch: this.debouncedUserSearch(),
    _r: this.refresh(),
  }));

  // ── Data ──────────────────────────────────────────────────────────────────
  readonly vm = toSignal<CommunityVm>(
    toObservable(this.query).pipe(
      switchMap(({ _r, ...p }) =>
        this.api.getAllPosts({
          page:       p.page,
          limit:      p.limit,
          userSearch: p.userSearch || undefined,
          visibility: p.visibility || undefined,
          search:     p.search     || undefined,
        }).pipe(
          map(data  => ({ data, loading: false, error: null } satisfies CommunityVm)),
          startWith(  { data: null, loading: true,  error: null } satisfies CommunityVm),
          catchError(() => of({ data: null, loading: false, error: 'Failed to load posts' } satisfies CommunityVm))
        )
      )
    )
  );

  readonly posts      = computed(() => this.vm()?.data?.docs      ?? []);
  readonly totalItems = computed(() => this.vm()?.data?.totalDocs ?? 0);

  // ── Filter events ─────────────────────────────────────────────────────────
  onSearch(v: string)      { this.searchQuery.set(v); }
  onUserSearch(v: string)  { this.userSearchQuery.set(v); this.filterParams.update(p => ({ ...p, page: 1 })); }
  onVisibility(v: string) { this.filterParams.update(p => ({ ...p, visibility: v === 'all' ? '' : v, page: 1 })); }
  onPage(e: PageEvent)    { this.filterParams.update(p => ({ ...p, page: e.pageIndex + 1, limit: e.pageSize })); }

  // ── Action events ─────────────────────────────────────────────────────────
  onView(post: Post): void {
    document.body.classList.add('dialog-open');
    const ref = this.dialog.open(PostDetailDialogComponent, {
      data:          post,
      panelClass:    'pumpo-dialog',
      backdropClass: 'pumpo-backdrop',
      width:         '660px',
      autoFocus:     false,
    });
    ref.afterClosed().subscribe(() => {
      if (this.dialog.openDialogs.length === 0) {
        document.body.classList.remove('dialog-open');
      }
    });
  }

  onDeletePost(post: Post): void {
    this.confirm.open({
      title:       this.transloco.translate('community.confirm_delete_post.title'),
      message:     this.transloco.translate('community.confirm_delete_post.message'),
      confirmText: this.transloco.translate('community.confirm_delete_post.confirmBtn'),
      type: 'danger',
      icon: 'delete_forever',
    }).subscribe(confirmed => {
      if (!confirmed) return;
      this.api.deletePost(post._id).subscribe({
        next: () => {
          this.snack.open(this.transloco.translate('community.toast.post_deleted'), 'OK', { duration: 3000 });
          this.refresh.update(v => v + 1);
        },
      });
    });
  }
}
