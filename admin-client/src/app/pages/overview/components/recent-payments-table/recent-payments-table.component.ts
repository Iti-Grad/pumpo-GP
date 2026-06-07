import { Component, input } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { RecentPayment } from '../../../../core/models/admin.models';

@Component({
  selector: 'app-recent-payments-table',
  standalone: true,
  imports: [CommonModule, RouterModule, CurrencyPipe, DatePipe, MatTableModule],
  template: `
    <div class="activity-card">
      <div class="card-header">
        <h2 class="card-title">RECENT PAYMENTS</h2>
        <a routerLink="/payments" class="view-all accent-text">View all →</a>
      </div>
      <div class="table-wrapper">
        <table mat-table [dataSource]="payments()" class="pumpo-table">

          <ng-container matColumnDef="user">
            <th mat-header-cell *matHeaderCellDef>USER</th>
            <td mat-cell *matCellDef="let p">
              <div class="cell-user">
                <span class="user-name">{{ p.userId?.fullName || '—' }}</span>
                <span class="user-email">{{ p.userId?.email || '' }}</span>
              </div>
            </td>
          </ng-container>

          <ng-container matColumnDef="amount">
            <th mat-header-cell *matHeaderCellDef>AMOUNT</th>
            <td mat-cell *matCellDef="let p" class="amount-cell">
              {{ p.amount | currency:'USD':'symbol':'1.0-2' }}
            </td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>STATUS</th>
            <td mat-cell *matCellDef="let p">
              <span class="status-badge" [class]="'badge-' + p.status">{{ p.status }}</span>
            </td>
          </ng-container>

          <ng-container matColumnDef="date">
            <th mat-header-cell *matHeaderCellDef>DATE</th>
            <td mat-cell *matCellDef="let p" class="muted-cell">
              {{ p.createdAt | date:'MMM d, y' }}
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="cols"></tr>
          <tr mat-row *matRowDef="let row; columns: cols;"></tr>
          <tr class="mat-mdc-no-data-row" *matNoDataRow>
            <td [attr.colspan]="cols.length" class="no-data">No recent payments</td>
          </tr>
        </table>
      </div>
    </div>
  `,
  styleUrl: './recent-payments-table.component.scss'
})
export class RecentPaymentsTableComponent {
  payments = input.required<RecentPayment[]>();
  cols = ['user', 'amount', 'status', 'date'];
}
