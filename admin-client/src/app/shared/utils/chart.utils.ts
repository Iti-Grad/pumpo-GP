import { StatPeriod } from '../../core/models/admin.models';

/** Rounds up to a "nice" number (1/2/5 × 10^n) so axis ticks land on clean values. */
export function niceMax(value: number): number {
  if (value <= 0) return 1;
  const exponent = Math.floor(Math.log10(value));
  const magnitude = Math.pow(10, exponent);
  const fraction = value / magnitude;
  const niceFraction = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  return niceFraction * magnitude;
}

/** Max number of bars shown per granularity — kept small enough that the chart never needs
 *  its own horizontal scroll (which the shared x-axis / gridlines aren't built to sync with),
 *  and that daily/weekly labels stay legible instead of overlapping. */
const VISIBLE_WINDOW: Record<StatPeriod, number> = { daily: 14, weekly: 12, monthly: 12 };

/** Keeps only the most recent points for the given granularity. */
export function recentWindow<T>(data: T[], granularity: StatPeriod): T[] {
  return data.slice(-VISIBLE_WINDOW[granularity]);
}

/** Formats a backend period key ("2026-07-04" | "2026-W27" | "2026-07") into a short axis label. */
export function formatPeriodLabel(period: string, granularity: StatPeriod): string {
  if (granularity === 'weekly') {
    const [year, week] = period.split('-W');
    return `W${week} '${year.slice(2)}`;
  }
  if (granularity === 'daily') {
    const date = new Date(`${period}T00:00:00`);
    if (Number.isNaN(date.getTime())) return period;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
  const [year, month] = period.split('-');
  const date = new Date(Number(year), Number(month) - 1, 1);
  if (Number.isNaN(date.getTime())) return period;
  return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
}
