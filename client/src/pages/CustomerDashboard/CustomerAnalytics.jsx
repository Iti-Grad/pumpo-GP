import { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Typography,
  Skeleton,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import { useThemeMode } from '../../context/ThemeContext';
import { getAccentColor, getLimeAlpha, getGlowStripe, FONT } from '../../theme/glowStripe';
import SectionLabel from '../../components/ui/SectionLabel';
import {
  useCustomerWorkoutLogs,
  useIsLoadingCustomerWorkouts,
  useFetchWorkoutLogs,
} from '../../store/customer/workouts/customerWorkoutsSelectors';


// Mock weekly volume data — replace when backend aggregation is ready
const MOCK_WEEKLY_VOLUME = [
  { day: 'MON', volume: 4200 },
  { day: 'TUE', volume: 3800 },
  { day: 'WED', volume: 5100 },
  { day: 'THU', volume: 6200 },
  { day: 'FRI', volume: 4700 },
  { day: 'SAT', volume: 7300 },
  { day: 'SUN', volume: 2100 },
];

const MOCK_MONTHLY_VOLUME = [
  { day: 'W1', volume: 18000 },
  { day: 'W2', volume: 22000 },
  { day: 'W3', volume: 19500 },
  { day: 'W4', volume: 25000 },
];

const MOCK_3M_VOLUME = [
  { day: 'M1', volume: 72000 },
  { day: 'M2', volume: 85000 },
  { day: 'M3', volume: 91000 },
];

const CustomTooltip = ({ active, payload, label, isDark }) => {
  if (!active || !payload?.length) return null;
  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: getLimeAlpha(isDark, 0.2),
        borderRadius: 2,
        px: 1.5,
        py: 1,
      }}
    >
      <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.7rem', color: 'text.disabled', letterSpacing: 1 }}>
        {label}
      </Typography>
      <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1rem', color: getAccentColor(isDark) }}>
        {payload[0].value.toLocaleString()} kg
      </Typography>
    </Box>
  );
};

const CustomerAnalytics = () => {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

  const [range, setRange] = useState('1W');

  const workoutLogs = useCustomerWorkoutLogs();
  const isLoading = useIsLoadingCustomerWorkouts();
  const fetchWorkoutLogs = useFetchWorkoutLogs();

  useEffect(() => {
    fetchWorkoutLogs();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Helper to calculate total volume for a single workout log
  const getLogVolume = (log) => {
    return (log.exercises || []).reduce((sum, ex) => {
      return sum + (ex.sets || 0) * (ex.reps || 0) * (ex.weight || 0);
    }, 0);
  };

  // Derive volume data dynamically from logs
  const volumeData = (() => {
    if (range === '1W') {
      const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      
      return days.map((day, i) => {
        const volume = workoutLogs
          .filter((log) => {
            const date = new Date(log.date || log.createdAt);
            if (date < oneWeekAgo) return false;
            const d = date.getDay();
            const adjusted = d === 0 ? 6 : d - 1;
            return adjusted === i;
          })
          .reduce((sum, log) => sum + getLogVolume(log), 0);
        return { day, volume };
      });
    } else if (range === '1M') {
      const weeks = ['W1', 'W2', 'W3', 'W4'];
      return weeks.map((week, i) => {
        const now = new Date();
        const startLimit = new Date();
        startLimit.setDate(now.getDate() - ((i + 1) * 7));
        const endLimit = new Date();
        endLimit.setDate(now.getDate() - (i * 7));
        
        const volume = workoutLogs
          .filter((log) => {
            const date = new Date(log.date || log.createdAt);
            return date >= startLimit && date < endLimit;
          })
          .reduce((sum, log) => sum + getLogVolume(log), 0);
        return { day: week, volume };
      });
    } else {
      const months = ['M1', 'M2', 'M3'];
      return months.map((month, i) => {
        const now = new Date();
        const startLimit = new Date();
        startLimit.setDate(now.getDate() - ((i + 1) * 30));
        const endLimit = new Date();
        endLimit.setDate(now.getDate() - (i * 30));
        
        const volume = workoutLogs
          .filter((log) => {
            const date = new Date(log.date || log.createdAt);
            return date >= startLimit && date < endLimit;
          })
          .reduce((sum, log) => sum + getLogVolume(log), 0);
        return { day: month, volume };
      });
    }
  })();

  // Derive consistency data from real logs
  const consistencyData = (() => {
    const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
    return days.map((day, i) => {
      const count = workoutLogs.filter((log) => {
        const d = new Date(log.date || log.createdAt).getDay();
        // Sunday=0 in JS, our array starts Monday
        const adjusted = d === 0 ? 6 : d - 1;
        return adjusted === i;
      }).length;
      return { day, sessions: count };
    });
  })();

  const accent = getAccentColor(isDark);

  const cardSx = {
    ...getGlowStripe(isDark),
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: 3,
    bgcolor: 'background.paper',
    p: 2.5,
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
    transition: 'border-color 0.3s',
  };

  const skeletonSx = { bgcolor: getLimeAlpha(isDark, 0.05), borderRadius: 3 };

  const axisStyle = {
    fontFamily: FONT,
    fontSize: 11,
    fill: isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.4)',
    fontWeight: 700,
    letterSpacing: 1,
  };

  return (
    <Box>
      {/* ─── Header ─── */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 4 }}>
        <Box>
          <SectionLabel>My Dashboard</SectionLabel>
          <Typography variant="h4" sx={{ fontFamily: FONT, fontWeight: 900, letterSpacing: -0.5, lineHeight: 1, color: 'text.primary' }}>
            ANALYTICS
          </Typography>
          <Typography sx={{ fontFamily: FONT, fontSize: '0.85rem', color: 'text.secondary', mt: 0.5 }}>
            Volume trends and session consistency
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: accent, boxShadow: `0 0 8px ${accent}`, animation: 'pulse 2s infinite', '@keyframes pulse': { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.4 } } }} />
          <Typography variant="caption" sx={{ fontWeight: 800, fontSize: '0.62rem', letterSpacing: 2, color: accent, fontFamily: FONT, textTransform: 'uppercase' }}>Live</Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* ─── Volume Trends ─── */}
          {isLoading ? (
            <Skeleton variant="rounded" height={300} sx={skeletonSx} />
          ) : (
            <Box sx={cardSx}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                <SectionLabel>Volume Trends</SectionLabel>
                <ToggleButtonGroup
                  value={range}
                  exclusive
                  onChange={(_, val) => val && setRange(val)}
                  size="small"
                >
                  {['1W', '1M', '3M'].map((r) => (
                    <ToggleButton
                      key={r}
                      value={r}
                      sx={{
                        fontFamily: FONT,
                        fontWeight: 700,
                        fontSize: '0.65rem',
                        letterSpacing: 1,
                        px: 1.5,
                        py: 0.3,
                        color: 'text.disabled',
                        border: '1px solid',
                        borderColor: 'divider',
                        '&.Mui-selected': {
                          bgcolor: getLimeAlpha(isDark, 0.1),
                          color: getAccentColor(isDark),
                          borderColor: getLimeAlpha(isDark, 0.3),
                        },
                        '&:hover': { bgcolor: getLimeAlpha(isDark, 0.05) },
                      }}
                    >
                      {r}
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>
              </Box>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={volumeData} barSize={28}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)'}
                    vertical={false}
                  />
                  <XAxis dataKey="day" tick={axisStyle} axisLine={false} tickLine={false} />
                  <YAxis tick={axisStyle} axisLine={false} tickLine={false} width={40} />
                  <Tooltip content={<CustomTooltip isDark={isDark} />} cursor={{ fill: getLimeAlpha(isDark, 0.04) }} />
                  <Bar
                    dataKey="volume"
                    fill={getLimeAlpha(isDark, 0.15)}
                    radius={[4, 4, 0, 0]}
                    activeBar={{ fill: getAccentColor(isDark) }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          )}

        {/* ─── Session Consistency ─── */}
          {isLoading ? (
            <Skeleton variant="rounded" height={240} sx={skeletonSx} />
          ) : (
            <Box sx={cardSx}>
              <SectionLabel>Weekly Consistency</SectionLabel>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={consistencyData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)'}
                    vertical={false}
                  />
                  <XAxis dataKey="day" tick={axisStyle} axisLine={false} tickLine={false} />
                  <YAxis tick={axisStyle} axisLine={false} tickLine={false} width={30} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      bgcolor: 'background.paper',
                      border: `1px solid ${getLimeAlpha(isDark, 0.2)}`,
                      borderRadius: 8,
                      fontFamily: FONT,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="sessions"
                    stroke={getAccentColor(isDark)}
                    strokeWidth={2}
                    dot={{ fill: getAccentColor(isDark), r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Box>
          )}

        {/* ─── Total Stats ─── */}
          <Box sx={cardSx}>
            <SectionLabel>All Time Stats</SectionLabel>
            <Grid container spacing={2}>
              {(() => {
                let totalSets = 0, totalReps = 0, maxWeight = 0;
                workoutLogs.forEach(log => {
                  log.exercises?.forEach(ex => {
                    totalSets += Number(ex.sets) || 0;
                    totalReps += Number(ex.reps) || 0;
                    if ((Number(ex.weight) || 0) > maxWeight) maxWeight = Number(ex.weight);
                  });
                });
                return [
                  { label: 'Total Sessions', value: workoutLogs.length },
                  { label: 'Total Sets', value: totalSets },
                  { label: 'Total Reps', value: totalReps },
                  { label: 'Max Weight', value: `${maxWeight} kg` },
                ];
              })().map((stat) => (
                <Grid item xs={6} key={stat.label}>
                  <Box
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      bgcolor: getLimeAlpha(isDark, 0.04),
                      border: '1px solid',
                      borderColor: 'divider',
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: FONT,
                        fontWeight: 900,
                        fontSize: '1.6rem',
                        color: getAccentColor(isDark),
                        lineHeight: 1,
                      }}
                    >
                      {stat.value}
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: FONT,
                        fontWeight: 700,
                        fontSize: '0.6rem',
                        letterSpacing: 1.5,
                        textTransform: 'uppercase',
                        color: 'text.disabled',
                        mt: 0.5,
                      }}
                    >
                      {stat.label}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Box>
      </Box>
    </Box>
  );
};

export default CustomerAnalytics;