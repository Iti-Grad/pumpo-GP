import { Component, OnInit, inject, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AdminApiService } from '../../../../core/services/admin-api.service';
import { ConfirmDialogService } from '../../../../core/services/confirm-dialog.service';
import { Post, PostComment, PaginatedResult } from '../../../../core/models/admin.models';
import { UserAvatarComponent } from '../../../../shared/components/user-avatar/user-avatar.component';

@Component({
  selector: 'app-post-detail-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, DatePipe, TranslocoPipe,
    MatDialogModule, MatButtonModule, MatIconModule,
    MatTooltipModule, MatProgressSpinnerModule,
    MatPaginatorModule, MatSnackBarModule,
    UserAvatarComponent,
  ],
  templateUrl: './post-detail-dialog.component.html',
  styleUrl: './post-detail-dialog.component.scss',
})
export class PostDetailDialogComponent implements OnInit {
  readonly post = inject<Post>(MAT_DIALOG_DATA);
  private api     = inject(AdminApiService);
  private confirm = inject(ConfirmDialogService);
  private snack   = inject(MatSnackBar);
  private transloco = inject(TranslocoService);
  readonly dialogRef = inject(MatDialogRef<PostDetailDialogComponent>);

  readonly commentsData   = signal<PaginatedResult<PostComment> | null>(null);
  readonly commentsLoading = signal(true);
  readonly page = signal(1);
  readonly limit = 10;

  readonly comments  = computed(() => this.commentsData()?.docs ?? []);
  readonly totalComments = computed(() => this.commentsData()?.totalDocs ?? 0);

  ngOnInit(): void {
    this.loadComments();
  }

  loadComments(): void {
    this.commentsLoading.set(true);
    this.api.getPostComments(this.post._id, { page: this.page(), limit: this.limit })
      .subscribe({
        next: (data) => { this.commentsData.set(data); this.commentsLoading.set(false); },
        error: ()    => { this.commentsLoading.set(false); },
      });
  }

  onPage(e: PageEvent): void {
    this.page.set(e.pageIndex + 1);
    this.loadComments();
  }

  onDeleteComment(comment: PostComment): void {
    this.confirm.open({
      title:       this.transloco.translate('community.confirm_delete_comment.title'),
      message:     this.transloco.translate('community.confirm_delete_comment.message'),
      confirmText: this.transloco.translate('community.confirm_delete_comment.confirmBtn') as string,
      type: 'danger',
      icon: 'delete_forever',
    }).subscribe(confirmed => {
      if (!confirmed) return;
      this.api.deleteComment(comment._id).subscribe({
        next: () => {
          this.snack.open(this.transloco.translate('community.toast.comment_deleted'), 'OK', { duration: 3000 });
          this.loadComments();
        },
      });
    });
  }
}
