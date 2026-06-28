import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Coach } from '../../../../core/models/admin.models';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { UserAvatarComponent } from '../../../../shared/components/user-avatar/user-avatar.component';
import { AdherenceBarComponent } from '../../../../shared/components/adherence-bar/adherence-bar.component';

@Component({
  selector: 'app-coaches-table',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, CurrencyPipe, DatePipe, TranslocoPipe,
    MatTableModule, MatPaginatorModule, MatIconModule,
    MatButtonModule, MatTooltipModule, MatProgressSpinnerModule,
    StatusBadgeComponent, UserAvatarComponent, AdherenceBarComponent,
  ],
  templateUrl: './coaches-table.component.html',
  styleUrl:    './coaches-table.component.scss'
})
export class CoachesTableComponent {
  coaches    = input.required<Coach[]>();
  loading    = input<boolean>(false);
  totalItems = input<number>(0);
  pageIndex  = input<number>(0);
  pageSize   = input<number>(10);

  pageChange    = output<PageEvent>();
  restrictCoach = output<Coach>();
  deleteCoach   = output<Coach>();
  viewCoach     = output<Coach>();

  readonly cols = ['avatar', 'name', 'status', 'clients', 'revenue', 'adherence', 'joined', 'actions'];
  readonly pageSizeOptions = [10, 25, 50];

  onPageSize(size: number): void {
    this.pageChange.emit({ pageIndex: 0, pageSize: size, length: this.totalItems() });
  }
}
