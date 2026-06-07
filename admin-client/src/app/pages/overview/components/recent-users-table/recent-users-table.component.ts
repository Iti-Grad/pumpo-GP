import { Component, input } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { RecentUser } from '../../../../core/models/admin.models';
import { RoleBadgeComponent } from '../../../../shared/components/role-badge/role-badge.component';

@Component({
  selector: 'app-recent-users-table',
  standalone: true,
  imports: [CommonModule, RouterModule, DatePipe, MatTableModule, RoleBadgeComponent],
  template: `
    <div class="activity-card">
      <div class="card-header">
        <h2 class="card-title">RECENT USERS</h2>
        <a routerLink="/users" class="view-all accent-text">View all →</a>
      </div>
      <div class="table-wrapper">
        <table mat-table [dataSource]="users()" class="pumpo-table">

          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>NAME</th>
            <td mat-cell *matCellDef="let u">
              <div class="cell-user">
                <span class="user-name">{{ u.fullName }}</span>
                <span class="user-email">{{ u.email }}</span>
              </div>
            </td>
          </ng-container>

          <ng-container matColumnDef="role">
            <th mat-header-cell *matHeaderCellDef>ROLE</th>
            <td mat-cell *matCellDef="let u">
              <app-role-badge [role]="u.role" />
            </td>
          </ng-container>

          <ng-container matColumnDef="joined">
            <th mat-header-cell *matHeaderCellDef>JOINED</th>
            <td mat-cell *matCellDef="let u" class="muted-cell">
              {{ u.createdAt | date:'MMM d, y' }}
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="cols"></tr>
          <tr mat-row *matRowDef="let row; columns: cols;"></tr>
          <tr class="mat-mdc-no-data-row" *matNoDataRow>
            <td [attr.colspan]="cols.length" class="no-data">No recent users</td>
          </tr>
        </table>
      </div>
    </div>
  `,
  styleUrl: './recent-users-table.component.scss'
})
export class RecentUsersTableComponent {
  users = input.required<RecentUser[]>();
  cols  = ['name', 'role', 'joined'];
}
