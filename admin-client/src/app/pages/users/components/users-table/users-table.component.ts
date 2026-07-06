import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { User } from '../../../../core/models/admin.models';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { RoleBadgeComponent } from '../../../../shared/components/role-badge/role-badge.component';
import { UserAvatarComponent } from '../../../../shared/components/user-avatar/user-avatar.component';

@Component({
  selector: 'app-users-table',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, DatePipe, TranslocoPipe,
    MatTableModule, MatPaginatorModule, MatIconModule,
    MatButtonModule, MatTooltipModule, MatProgressSpinnerModule,
    StatusBadgeComponent, RoleBadgeComponent, UserAvatarComponent,
  ],
  templateUrl: './users-table.component.html',
  styleUrl:    './users-table.component.scss'
})
export class UsersTableComponent {
  // ── Inputs ────────────────────────────────────────────────────────────────────
  users      = input.required<User[]>();
  loading    = input<boolean>(false);
  totalItems = input<number>(0);
  pageIndex  = input<number>(0);
  pageSize   = input<number>(10);

  // ── Outputs ───────────────────────────────────────────────────────────────────
  pageChange     = output<PageEvent>();
  restrictUser   = output<User>();
  deleteUser     = output<User>();
  hardDeleteUser = output<User>();
  viewUser       = output<User>();

  readonly cols = ['avatar', 'name', 'role', 'status', 'coach', 'joined', 'actions'];
  readonly pageSizeOptions = [10, 25, 50];

  onPageSize(size: number): void {
    this.pageChange.emit({ pageIndex: 0, pageSize: size, length: this.totalItems() });
  }
}
