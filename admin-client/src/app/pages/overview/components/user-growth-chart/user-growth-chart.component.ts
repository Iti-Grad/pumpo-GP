import { Component, computed, input, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { GrowthDataPoint, StatPeriod } from '../../../../core/models/admin.models';
import { niceMax, formatPeriodLabel, recentWindow } from '../../../../shared/utils/chart.utils';

@Component({
  selector: 'app-user-growth-chart',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, DecimalPipe, TranslocoPipe, MatProgressSpinnerModule],
  templateUrl: './user-growth-chart.component.html',
  styleUrl: './user-growth-chart.component.scss',
})
export class UserGrowthChartComponent {
  data = input<GrowthDataPoint[]>([]);
  loading = input<boolean>(false);
  period = input<StatPeriod>('monthly');

  readonly hoverIndex = signal<number | null>(null);

  readonly visibleData = computed(() => recentWindow(this.data(), this.period()));
  readonly maxValue = computed(() => niceMax(Math.max(1, ...this.visibleData().map(d => d.total))));
  readonly ticks = computed(() => {
    const max = this.maxValue();
    return [max, max * 0.75, max * 0.5, max * 0.25, 0];
  });

  pct(count: number): number {
    const max = this.maxValue();
    return max > 0 ? (count / max) * 100 : 0;
  }

  label(period: string): string {
    return formatPeriodLabel(period, this.period());
  }
}
