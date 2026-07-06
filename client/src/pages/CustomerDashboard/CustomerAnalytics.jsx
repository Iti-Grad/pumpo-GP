import { useEffect, useState } from 'react';
import { Box, Grid, Typography, Skeleton, ToggleButton, ToggleButtonGroup } from '@mui/material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line,
} from 'recharts';
import { useThemeMode } from '../../context/ThemeContext';
import { getAccentColor, getLimeAlpha, getGlowStripe, FONT } from '../../theme/glowStripe';
import SectionLabel from '../../components/ui/SectionLabel';
import {
  useWorkoutAnalytics,
  useNutritionAnalytics,
  useIsLoadingWorkoutAnalytics,
  useIsLoadingNutritionAnalytics,
  useFetchWorkoutAnalytics,
  useFetchNutritionAnalytics,
} from '../../store/customer/analytics/customerAnalyticsSelectors';
import { normalizeSeries } from '../../store/customer/analytics/customerAnalyticsStore';

const CustomTooltip = ({ active, payload, label, isDark, unit }) => {
  if (!active || !payload?.length) return null;
  return (
    <Box sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: getLimeAlpha(isDark, 0.2), borderRadius: 2, px: 1.5, py: 1 }}>
      <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.7rem', color: 'text.disabled', letterSpacing: 1 }}>{label}</Typography>
      <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1rem', color: getAccentColor(isDark) }}>
        {payload[0].value.toLocaleString()} {unit}
      </Typography>
    </Box>
  );
};

const CustomerAnalytics = () => {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const accent = getAccentColor(isDark);

  const [range, setRange] = useState('1W');

  const workoutAnalytics   = useWorkoutAnalytics();
  const nutritionAnalytics = useNutritionAnalytics();
  const isLoadingWorkout   = useIsLoadingWorkoutAnalytics();
  const isLoadingNutrition = useIsLoadingNutritionAnalytics();
  const fetchWorkoutAnalytics   = useFetchWorkoutAnalytics();
  const fetchNutritionAnalytics = useFetchNutritionAnalytics();

  useEffect(() => {
    fetchWorkoutAnalytics(range);
    fetchNutritionAnalytics(range);
  }, [range]); // eslint-disable-line react-hooks/exhaustive-deps

  // ADJUST: keys are default until confirm the actual shape of AnalyticsService
  const volumeData       = normalizeSeries(workoutAnalytics?.volumeSeries || workoutAnalytics);
  const consistencyData  = normalizeSeries(workoutAnalytics?.consistencySeries).length
    ? normalizeSeries(workoutAnalytics?.consistencySeries)
    : normalizeSeries(workoutAnalytics?.sessionsSeries);
  const caloriesData     = normalizeSeries(nutritionAnalytics?.caloriesSeries || nutritionAnalytics);

  const totalSessions = workoutAnalytics?.totalSessions ?? workoutAnalytics?.sessionsCount ?? '—';
  const totalSets      = workoutAnalytics?.totalSets ?? '—';
  const totalReps      = workoutAnalytics?.totalReps ?? '—';
  const maxWeight       = workoutAnalytics?.maxWeight ?? '—';

  const avgCalories = nutritionAnalytics?.avgCalories ?? nutritionAnalytics?.averageCalories ?? '—';
  const avgProtein  = nutritionAnalytics?.avgProtein  ?? '—';
  const avgCarbs    = nutritionAnalytics?.avgCarbs    ?? '—';
  const avgFats     = nutritionAnalytics?.avgFats     ?? '—';

  const cardSx = {
    ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3,
    bgcolor: 'background.paper', p: 2.5, height: '100%', display: 'flex', flexDirection: 'column',
    '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) }, transition: 'border-color 0.3s',
  };
  const skeletonSx = { bgcolor: getLimeAlpha(isDark, 0.05), borderRadius: 3 };
  const axisStyle = { fontFamily: FONT, fontSize: 11, fill: isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.4)', fontWeight: 700, letterSpacing: 1 };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 4 }}>
        <Box>
          <SectionLabel>My Dashboard</SectionLabel>
          <Typography variant="h4" sx={{ fontFamily: FONT, fontWeight: 900, letterSpacing: -0.5, lineHeight: 1, color: 'text.primary' }}>
            ANALYTICS
          </Typography>
          <Typography sx={{ fontFamily: FONT, fontSize: '0.85rem', color: 'text.secondary', mt: 0.5 }}>
            Volume, consistency, and nutrition trends
          </Typography>
        </Box>
        <ToggleButtonGroup value={range} exclusive onChange={(_, val) => val && setRange(val)} size="small">
          {['1W', '1M', '3M'].map((r) => (
            <ToggleButton
              key={r} value={r}
              sx={{
                fontFamily: FONT, fontWeight: 700, fontSize: '0.65rem', letterSpacing: 1, px: 1.5, py: 0.3,
                color: 'text.disabled', border: '1px solid', borderColor: 'divider',
                '&.Mui-selected': { bgcolor: getLimeAlpha(isDark, 0.1), color: accent, borderColor: getLimeAlpha(isDark, 0.3) },
                '&:hover': { bgcolor: getLimeAlpha(isDark, 0.05) },
              }}
            >
              {r}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

        {/* ─── Volume Trends ─── */}
        {isLoadingWorkout ? (
          <Skeleton variant="rounded" height={300} sx={skeletonSx} />
        ) : (
          <Box sx={cardSx}>
            <SectionLabel>Volume Trends</SectionLabel>
            {volumeData.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={volumeData} barSize={28}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)'} vertical={false} />
                  <XAxis dataKey="label" tick={axisStyle} axisLine={false} tickLine={false} />
                  <YAxis tick={axisStyle} axisLine={false} tickLine={false} width={40} />
                  <Tooltip content={<CustomTooltip isDark={isDark} unit="kg" />} cursor={{ fill: getLimeAlpha(isDark, 0.04) }} />
                  <Bar dataKey="value" fill={getLimeAlpha(isDark, 0.15)} radius={[4, 4, 0, 0]} activeBar={{ fill: accent }} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <Typography sx={{ fontSize: '0.85rem', color: 'text.disabled', textAlign: 'center', py: 4 }}>No data for this period</Typography>
            )}
          </Box>
        )}

        {/* ─── Session Consistency ─── */}
        {isLoadingWorkout ? (
          <Skeleton variant="rounded" height={240} sx={skeletonSx} />
        ) : (
          <Box sx={cardSx}>
            <SectionLabel>Session Consistency</SectionLabel>
            {consistencyData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={consistencyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)'} vertical={false} />
                  <XAxis dataKey="label" tick={axisStyle} axisLine={false} tickLine={false} />
                  <YAxis tick={axisStyle} axisLine={false} tickLine={false} width={30} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip isDark={isDark} unit="sessions" />} />
                  <Line type="monotone" dataKey="value" stroke={accent} strokeWidth={2} dot={{ fill: accent, r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <Typography sx={{ fontSize: '0.85rem', color: 'text.disabled', textAlign: 'center', py: 4 }}>No data for this period</Typography>
            )}
          </Box>
        )}

        {/* ─── Workout Totals ─── */}
        <Box sx={cardSx}>
          <SectionLabel>Workout Totals ({range})</SectionLabel>
          <Grid container spacing={2}>
            {[
              { label: 'Total Sessions', value: totalSessions },
              { label: 'Total Sets',     value: totalSets },
              { label: 'Total Reps',     value: totalReps },
              { label: 'Max Weight',     value: maxWeight !== '—' ? `${maxWeight} kg` : '—' },
            ].map((stat) => (
              <Grid item xs={6} key={stat.label}>
                <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.04), border: '1px solid', borderColor: 'divider' }}>
                  <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.6rem', color: accent, lineHeight: 1 }}>{stat.value}</Typography>
                  <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.disabled', mt: 0.5 }}>{stat.label}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* ─── NEW: Nutrition Analytics ─── */}
        {isLoadingNutrition ? (
          <Skeleton variant="rounded" height={280} sx={skeletonSx} />
        ) : (
          <Box sx={cardSx}>
            <SectionLabel>Nutrition Trends</SectionLabel>
            {caloriesData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={caloriesData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)'} vertical={false} />
                  <XAxis dataKey="label" tick={axisStyle} axisLine={false} tickLine={false} />
                  <YAxis tick={axisStyle} axisLine={false} tickLine={false} width={40} />
                  <Tooltip content={<CustomTooltip isDark={isDark} unit="kcal" />} />
                  <Line type="monotone" dataKey="value" stroke="#38bdf8" strokeWidth={2} dot={{ fill: '#38bdf8', r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <Typography sx={{ fontSize: '0.85rem', color: 'text.disabled', textAlign: 'center', py: 4 }}>No nutrition data for this period</Typography>
            )}

            <Grid container spacing={2} sx={{ mt: 1 }}>
              {[
                { label: 'Avg Calories', value: avgCalories, unit: 'kcal', color: '#38bdf8' },
                { label: 'Avg Protein',  value: avgProtein,  unit: 'g',    color: accent },
                { label: 'Avg Carbs',    value: avgCarbs,    unit: 'g',    color: '#38bdf8' },
                { label: 'Avg Fats',     value: avgFats,     unit: 'g',    color: 'rgba(255,255,255,0.5)' },
              ].map((stat) => (
                <Grid item xs={6} sm={3} key={stat.label}>
                  <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.04), border: '1px solid', borderColor: 'divider' }}>
                    <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.2rem', color: stat.color, lineHeight: 1 }}>
                      {stat.value}{stat.value !== '—' ? ` ${stat.unit}` : ''}
                    </Typography>
                    <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.58rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.disabled', mt: 0.5 }}>
                      {stat.label}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default CustomerAnalytics;