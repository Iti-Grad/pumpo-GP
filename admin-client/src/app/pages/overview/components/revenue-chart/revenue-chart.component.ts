import { Component, computed, input, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RevenueDataPoint, StatPeriod } from '../../../../core/models/admin.models';
import { niceMax, formatPeriodLabel, recentWindow } from '../../../../shared/utils/chart.utils';

@Component({
  selector: 'app-revenue-chart',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, CurrencyPipe, TranslocoPipe, MatProgressSpinnerModule],
  templateUrl: './revenue-chart.component.html',
  styleUrl: './revenue-chart.component.scss',
})
export class RevenueChartComponent {
  data = input<RevenueDataPoint[]>([]);
  loading = input<boolean>(false);
  period = input<StatPeriod>('monthly');

  readonly hoverIndex = signal<number | null>(null);

  readonly visibleData = computed(() => recentWindow(this.data(), this.period()));
  readonly maxValue = computed(() => niceMax(Math.max(1, ...this.visibleData().map(d => d.revenue))));
  readonly ticks = computed(() => {
    const max = this.maxValue();
    return [max, max * 0.75, max * 0.5, max * 0.25, 0];
  });

  pct(revenue: number): number {
    const max = this.maxValue();
    return max > 0 ? (revenue / max) * 100 : 0;
  }

  label(period: string): string {
    return formatPeriodLabel(period, this.period());
  }
}
