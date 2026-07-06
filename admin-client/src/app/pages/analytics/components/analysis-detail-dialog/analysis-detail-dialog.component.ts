import { Component, OnInit, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TranslocoPipe } from '@jsverse/transloco';
import { AdminApiService } from '../../../../core/services/admin-api.service';
import { AiAnalysis } from '../../../../core/models/admin.models';
import { UserAvatarComponent } from '../../../../shared/components/user-avatar/user-avatar.component';
import { RiskBadgeComponent } from '../../../../shared/components/risk-badge/risk-badge.component';

@Component({
  selector: 'app-analysis-detail-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, DatePipe, DecimalPipe, TranslocoPipe,
    MatDialogModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule,
    UserAvatarComponent, RiskBadgeComponent,
  ],
  templateUrl: './analysis-detail-dialog.component.html',
  styleUrl: './analysis-detail-dialog.component.scss',
})
export class AnalysisDetailDialogComponent implements OnInit {
  ref  = inject(MatDialogRef<AnalysisDetailDialogComponent>);
  /** Either a real id to fetch, or an already-loaded (e.g. sample) analysis to render as-is. */
  data = inject<{ analysisId?: string; analysis?: AiAnalysis }>(MAT_DIALOG_DATA);
  private api = inject(AdminApiService);

  readonly analysis = signal<AiAnalysis | null>(null);
  readonly loading   = signal(true);
  readonly error     = signal<string | null>(null);

  ngOnInit(): void {
    if (this.data.analysis) {
      this.analysis.set(this.data.analysis);
      this.loading.set(false);
      return;
    }
    this.api.getAnalysisById(this.data.analysisId!).subscribe({
      next: a => { this.analysis.set(a); this.loading.set(false); },
      error: () => { this.error.set('Failed to load analysis details'); this.loading.set(false); },
    });
  }
}
