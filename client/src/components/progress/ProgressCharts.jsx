import { useState } from 'react';
import { Box, Button, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useLanguage } from '../../context/LanguageContext';
import { formatDay } from '../../utils/dateRange';
import Card from './Card';

const HEIGHT = 220;
const number = (value) => (value ?? null) === null ? '—' : value.toLocaleString('en');
const withUnit = (row, { key, unit }) => ((row[key] ?? null) === null ? '—' : `${number(row[key])}${unit}`);
const axisNumber = (value) => (value >= 10000 ? `${value / 1000}K` : value.toLocaleString('en'));

/** Checked for color blindness on both backgrounds */
const useColors = () => {
  const { palette } = useTheme();
  const isDark = palette.mode === 'dark';
  return {
    first: isDark ? '#84a81c' : '#0e8049', second: '#3b82f6',
    surface: palette.background.paper, text: palette.text.secondary, grid: palette.divider,
  };
};

const ColorKey = ({ color }) => <Box component="span" sx={{ display: 'inline-block', width: 10, height: 10, borderRadius: 0.5, bgcolor: color, flexShrink: 0 }} />;

/** series: [{ key, label, color, unit }]. Shows a chart, or the same numbers as a table. */
function ChartCard({ title, rows, series, xLabel, rowLabel, isLoading, isEmpty, children }) {
  const { t } = useLanguage();
  const [asTable, setAsTable] = useState(false);
  return (
    <Card
      title={title} isLoading={isLoading}
      action={!isEmpty && <Button size="small" onClick={() => setAsTable(!asTable)} sx={{ p: 0.5, fontSize: '0.72rem', letterSpacing: 0, textTransform: 'none' }}>{t(asTable ? 'progress.as_chart' : 'progress.as_table')}</Button>}
    >
      {isEmpty ? (
        <Box sx={{ height: HEIGHT, display: 'grid', placeItems: 'center' }}><Typography sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>{t('progress.nothing')}</Typography></Box>
      ) : asTable ? (
        <Box sx={{ maxHeight: HEIGHT, overflow: 'auto' }}>
          <Table size="small" stickyHeader>
            <TableHead><TableRow><TableCell sx={{ bgcolor: 'background.paper' }}>{xLabel}</TableCell>{series.map((s) => <TableCell key={s.key} sx={{ bgcolor: 'background.paper' }}>{s.label}</TableCell>)}</TableRow></TableHead>
            <TableBody>
              {rows.map((row, index) => (
                <TableRow key={index}><TableCell>{rowLabel(row)}</TableCell>{series.map((s) => <TableCell key={s.key}>{withUnit(row, s)}</TableCell>)}</TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      ) : (
        <>
          {series.length > 1 && (
            <Box sx={{ display: 'flex', gap: 2, mb: 1 }}>
              {series.map((s) => <Typography key={s.key} sx={{ display: 'flex', alignItems: 'center', gap: 0.7, fontSize: '0.72rem', color: 'text.secondary' }}><ColorKey color={s.color} />{s.label}</Typography>)}
            </Box>
          )}
          {/* Charts read from left to right in both languages */}
          <Box dir="ltr" sx={{ height: series.length > 1 ? HEIGHT - 26 : HEIGHT }}><ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer></Box>
        </>
      )}
    </Card>
  );
}

function ChartTooltip({ active, payload, series, rowLabel, dir }) {
  const row = active && payload?.[0]?.payload;
  if (!row) return null;
  return (
    <Box dir={dir} sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 1.5, px: 1.5, py: 1, boxShadow: 3 }}>
      <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', mb: 0.4 }}>{rowLabel(row)}</Typography>
      {series.map((s) => (
        <Typography key={s.key} sx={{ display: 'flex', alignItems: 'center', gap: 0.7, fontSize: '0.8rem' }}>
          <ColorKey color={s.color} />{s.label}: <b>{withUnit(row, s)}</b>
        </Typography>
      ))}
    </Box>
  );
}

/** progress: the answer of GET /coach/customer-progress. Every chart covers exactly its days. */
export default function ProgressCharts({ progress, isLoading, only }) {
  const { t, lang, isRTL } = useLanguage();
  const colors = useColors();
  const { from, to, unit, points, weight, adherence } = progress;

  const short = (day) => formatDay(day, lang, false);
  const inWeek = (day) => t('progress.week_of', { date: formatDay(day < from ? from : day, lang) });
  const dayLabel = (row) => formatDay(row.day, lang);
  const pointLabel = unit === 'day' ? dayLabel : (row) => inWeek(row.day);
  const dir = isRTL ? 'rtl' : 'ltr';

  const axis = { tick: { fill: colors.text, fontSize: 11 }, tickLine: false, axisLine: false };
  const tooltip = (series, rowLabel) => ({ content: <ChartTooltip series={series} rowLabel={rowLabel} dir={dir} />, isAnimationActive: false });
  const bars = (rows, name, series, label, yAxis) => (
    <BarChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barGap={2}>
      <CartesianGrid vertical={false} stroke={colors.grid} />
      <XAxis {...axis} dataKey={name} tickFormatter={(day) => short(day < from ? from : day)} minTickGap={24} />
      <YAxis {...axis} width={44} tickFormatter={axisNumber} {...yAxis} />
      <Tooltip {...tooltip(series, label)} cursor={{ fill: colors.grid, fillOpacity: 0.5 }} />
      {series.map((s) => <Bar key={s.key} dataKey={s.key} fill={s.color} maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={false} />)}
    </BarChart>
  );

  const weightSeries = [{ key: 'weight', label: t('progress.weight'), color: colors.first, unit: ` ${t('progress.kg_short')}` }];
  const weightRows = weight.points.map((point) => ({ ...point, time: Date.parse(point.day) }));
  const values = weightRows.map((row) => row.weight);
  const lowest = Math.floor(Math.min(...values)) - 1;
  const step = Math.ceil((Math.max(...values) + 1 - lowest) / 4); // whole kilograms between the lines
  const weightChart = (
    <ChartCard title={t('progress.chart_weight')} rows={weightRows} series={weightSeries} xLabel={t('progress.day')} rowLabel={dayLabel} isLoading={isLoading} isEmpty={!weightRows.length}>
      <LineChart data={weightRows} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} stroke={colors.grid} />
        <XAxis {...axis} dataKey="time" type="number" scale="time" domain={[Date.parse(from), Date.parse(to)]} tickFormatter={short} minTickGap={24} />
        <YAxis {...axis} width={44} domain={[lowest, lowest + 4 * step]} ticks={[0, 1, 2, 3, 4].map((line) => lowest + line * step)} />
        <Tooltip {...tooltip(weightSeries, dayLabel)} cursor={{ stroke: colors.text }} />
        <Line dataKey="weight" stroke={colors.first} strokeWidth={2} dot={{ r: 4, fill: colors.first, stroke: colors.surface, strokeWidth: 2 }} activeDot={{ r: 6, stroke: colors.surface, strokeWidth: 2 }} isAnimationActive={false} />
      </LineChart>
    </ChartCard>
  );
  if (only === 'weight') return weightChart;

  const scoreSeries = [
    { key: 'workout', label: t('progress.workout_score'), color: colors.first, unit: '%' },
    { key: 'nutrition', label: t('progress.nutrition_score'), color: colors.second, unit: '%' },
  ];
  const calorieSeries = [{ key: 'calories', label: t('progress.calories'), color: colors.first, unit: '' }];
  const volumeSeries = [
    { key: 'volume', label: t('progress.volume'), color: colors.first, unit: ` ${t('progress.kg_short')}` },
  ];
  const pointCard = { xLabel: t(unit === 'day' ? 'progress.day' : 'progress.week'), rowLabel: pointLabel, isLoading, rows: points };

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
      <ChartCard
        title={t('progress.chart_adherence')} rows={adherence.weeks} series={scoreSeries} xLabel={t('progress.week')} rowLabel={(row) => inWeek(row.week)}
        isLoading={isLoading} isEmpty={adherence.overall === null}
      >
        {bars(adherence.weeks, 'week', scoreSeries, (row) => inWeek(row.week), { domain: [0, 100], ticks: [0, 50, 100], tickFormatter: (value) => `${value}%` })}
      </ChartCard>
      {weightChart}
      <ChartCard {...pointCard} title={t(`progress.chart_calories_${unit}`)} series={calorieSeries} isEmpty={progress.nutrition.calories === null}>
        {bars(points, 'day', calorieSeries, pointLabel)}
      </ChartCard>
      <ChartCard {...pointCard} title={t(`progress.chart_volume_${unit}`)} series={volumeSeries} isEmpty={!progress.workouts.volume}>
        {bars(points, 'day', volumeSeries, pointLabel)}
      </ChartCard>
    </Box>
  );
}
