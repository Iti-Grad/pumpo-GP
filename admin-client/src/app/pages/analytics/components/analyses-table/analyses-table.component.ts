import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AiAnalysis } from '../../../../core/models/admin.models';
import { UserAvatarComponent } from '../../../../shared/components/user-avatar/user-avatar.component';
import { RiskBadgeComponent } from '../../../../shared/components/risk-badge/risk-badge.component';
import { AdherenceBarComponent } from '../../../../shared/components/adherence-bar/adherence-bar.component';

@Component({
  selector: 'app-analyses-table',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, DatePipe, TranslocoPipe,
    MatTableModule, MatPaginatorModule, MatIconModule,
    MatButtonModule, MatTooltipModule, MatProgressSpinnerModule,
    UserAvatarComponent, RiskBadgeComponent, AdherenceBarComponent,
  ],
  templateUrl: './analyses-table.component.html',
  styleUrl: './analyses-table.component.scss'
})
export class AnalysesTableComponent {
  analyses   = input.required<AiAnalysis[]>();
  loading    = input<boolean>(false);
  totalItems = input<number>(0);
  pageIndex  = input<number>(0);
  pageSize   = input<number>(10);

  pageChange = output<PageEvent>();
  viewAnalysis = output<AiAnalysis>();

  readonly cols = ['avatar', 'customer', 'adherence', 'risk', 'generated', 'actions'];
  readonly pageSizeOptions = [10, 25, 50];

  onPageSize(size: number): void {
    this.pageChange.emit({ pageIndex: 0, pageSize: size, length: this.totalItems() });
  }
}
