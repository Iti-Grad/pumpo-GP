import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Post } from '../../../../core/models/admin.models';
import { UserAvatarComponent } from '../../../../shared/components/user-avatar/user-avatar.component';

@Component({
  selector: 'app-posts-table',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, DatePipe, TranslocoPipe,
    MatTableModule, MatPaginatorModule, MatIconModule,
    MatButtonModule, MatTooltipModule, MatProgressSpinnerModule,
    UserAvatarComponent,
  ],
  templateUrl: './posts-table.component.html',
  styleUrl: './posts-table.component.scss',
})
export class PostsTableComponent {
  posts      = input.required<Post[]>();
  loading    = input<boolean>(false);
  totalItems = input<number>(0);
  pageIndex  = input<number>(0);
  pageSize   = input<number>(10);

  pageChange  = output<PageEvent>();
  viewPost    = output<Post>();
  deletePost  = output<Post>();

  readonly cols = ['avatar', 'author', 'content', 'visibility', 'likes', 'comments', 'date', 'actions'];
  readonly pageSizeOptions = [10, 25, 50];

  onPageSize(size: number): void {
    this.pageChange.emit({ pageIndex: 0, pageSize: size, length: this.totalItems() });
  }

  truncate(text: string, max = 35): string {
    return text.length > max ? text.slice(0, max) + '…' : text;
  }
}
