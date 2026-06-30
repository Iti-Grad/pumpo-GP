import { useEffect } from 'react';
import {
  Box, Typography, Button, Avatar, Chip, LinearProgress,
  Paper, Skeleton, IconButton, Tooltip, Divider,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  Edit as EditIcon,
  FitnessCenter as FitnessIcon,
  Restaurant as NutritionIcon,
  CheckCircle as CheckIcon,
  TrendingUp as TrendIcon,
  CalendarToday as CalendarIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor, getGlowStripe, getLimeAlpha } from '../../theme/glowStripe';
import useClientsStore from '../../store/coach/clients/clientsStore';
import useCheckinsStore from '../../store/coach/checkins/checkinsStore';
import useNutritionStore from '../../store/coach/nutrition/nutritionStore';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const SectionLabel = ({ children, sx = {} }) => (
  <Typography
    variant="caption"
    sx={{
      fontWeight: 800, color: 'text.disabled', letterSpacing: 2.5,
      fontSize: '0.62rem', fontFamily: FONT, textTransform: 'uppercase',
      display: 'block', mb: 1.5, ...sx,
    }}
  >
    {children}
  </Typography>
);

const StatCard = ({ label, value, sub, color, isDark }) => (
  <Box
    sx={{
      ...getGlowStripe(isDark),
      p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider',
      bgcolor: 'background.paper', transition: 'border-color 0.2s',
      '&:hover': { borderColor: color ? `${color}40` : getLimeAlpha(isDark, 0.2) },
    }}
  >
    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 1.5, fontSize: '0.6rem', fontFamily: FONT, textTransform: 'uppercase', display: 'block', mb: 0.5 }}>
      {label}
    </Typography>
    <Typography variant="h5" sx={{ fontWeight: 900, fontFamily: FONT, lineHeight: 1, color: color || 'text.primary' }}>
      {value}
    </Typography>
    {sub && (
      <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.62rem', fontFamily: FONT, mt: 0.5, display: 'block' }}>
        {sub}
      </Typography>
    )}
  </Box>
);

const ClientProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const { isRTL } = useLanguage();
  const isDark = theme.palette.mode === 'dark';

  // ── clients store ──
  const clients = useClientsStore((state) => state.clients);
  const isLoadingClients = useClientsStore((state) => state.isLoadingClients);
  const fetchClients = useClientsStore((state) => state.fetchClients);
  const clientProgress = useClientsStore((state) => state.clientProgress);
  const fetchClientProgress = useClientsStore((state) => state.fetchClientProgress);

  // ── checkins store ──
  const clientLogs = useCheckinsStore((state) => state.clientLogs);
  const scores = useCheckinsStore((state) => state.scores);
  const isLoadingLogs = useCheckinsStore((state) => state.isLoadingLogs);
  const fetchClientLogs = useCheckinsStore((state) => state.fetchClientLogs);
  const fetchScores = useCheckinsStore((state) => state.fetchScores);

  // ── nutrition store ──
  const nutritionLogs = useNutritionStore((state) => state.nutritionLogs);
  const isLoadingNutrition = useNutritionStore((state) => state.isLoadingLogs);
  const fetchNutritionLogs = useNutritionStore((state) => state.fetchNutritionLogs);

  useEffect(() => {
    if (clients.length === 0) {
      fetchClients({ page: 1, limit: 50 });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (id) {
      fetchClientLogs(id, { type: 'workout', limit: 5 });
      fetchScores(id);
      fetchClientProgress(id, 'weekly');
      fetchNutritionLogs({ userId: id, page: 1, limit: 1 });
    }
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const client = clients.find((c) => c._id === id || c.id === id);

  // ── stats — derived from real data ──
  const workoutLogs = Array.isArray(clientLogs) ? clientLogs : [];
  const latestScore = scores?.[0];
  const latestProgress = clientProgress?.at(-1);
  const stats = [
    {
      label: 'Sessions Completed',
      value: workoutLogs.length > 0 ? workoutLogs.length : '—',
      sub: 'Fetched logs',
      color: getAccentColor(isDark),
    },
    {
      label: 'Workout Adherence',
      value: latestScore?.workoutAdherence != null ? `${latestScore.workoutAdherence}%` : '—',
      sub: 'Latest score',
    },
    {
      label: 'Nutrition Adherence',
      value: latestScore?.nutritionAdherence != null ? `${latestScore.nutritionAdherence}%` : '—',
      sub: 'Latest score',
      color: '#3b82f6',
    },
    {
      label: 'Avg Weight',
      value: latestProgress?.avgWeight != null ? `${latestProgress.avgWeight} kg` : '—',
      sub: 'Latest week',
      color: '#f59e0b',
    },
  ];

  // ── recent workouts — from customer logs ──
  const recentWorkouts = workoutLogs.slice(0, 3).map((log) => ({
    day: new Date(log.date).toLocaleDateString('en-US', { weekday: 'long' }),
    name: log.summary || 'Workout Session',
    date: new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    status: log.status,
  }));

  // ── macros — from latest nutrition log ──
  const latestNutrition = nutritionLogs?.[0];
  const totalProtein = latestNutrition?.meals?.reduce((s, m) => s + (m.protein || 0), 0) || 0;
  const totalCarbs = latestNutrition?.meals?.reduce((s, m) => s + (m.carbs || 0), 0) || 0;
  const totalFat = latestNutrition?.meals?.reduce((s, m) => s + (m.fat || 0), 0) || 0;
  const macros = [
    { label: 'Calories', value: latestNutrition?.totalDailyCalories?.toLocaleString() ?? '—', unit: 'kcal', progress: latestNutrition ? Math.min(100, Math.round((latestNutrition.totalDailyCalories / 2500) * 100)) : 0, color: getAccentColor(isDark) },
    { label: 'Protein', value: totalProtein > 0 ? String(totalProtein) : '—', unit: 'g', progress: totalProtein > 0 ? Math.min(100, Math.round((totalProtein / 220) * 100)) : 0, color: '#3b82f6' },
    { label: 'Carbs', value: totalCarbs > 0 ? String(totalCarbs) : '—', unit: 'g', progress: totalCarbs > 0 ? Math.min(100, Math.round((totalCarbs / 310) * 100)) : 0, color: '#f59e0b' },
    { label: 'Fats', value: totalFat > 0 ? String(totalFat) : '—', unit: 'g', progress: totalFat > 0 ? Math.min(100, Math.round((totalFat / 80) * 100)) : 0, color: '#a855f7' },
  ];

  // ── progress section — from clientProgress ──
  const prevProgress = clientProgress?.at(-2);
  const progressMetrics = clientProgress?.length > 0 ? [
    {
      label: 'Avg Weight',
      value: latestProgress?.avgWeight != null ? `${latestProgress.avgWeight} kg` : '—',
      change: latestProgress?.avgWeight != null && prevProgress?.avgWeight != null
        ? `${(latestProgress.avgWeight - prevProgress.avgWeight) >= 0 ? '+' : ''}${(latestProgress.avgWeight - prevProgress.avgWeight).toFixed(1)} kg`
        : null,
      positive: latestProgress?.avgWeight != null && prevProgress?.avgWeight != null
        ? latestProgress.avgWeight <= prevProgress.avgWeight
        : true,
    },
    {
      label: 'Avg Calories',
      value: latestProgress?.avgCalories != null ? `${Math.round(latestProgress.avgCalories)} kcal` : '—',
      change: latestProgress?.avgCalories != null && prevProgress?.avgCalories != null
        ? `${(latestProgress.avgCalories - prevProgress.avgCalories) >= 0 ? '+' : ''}${Math.round(latestProgress.avgCalories - prevProgress.avgCalories)} kcal`
        : null,
      positive: true,
    },
  ] : null;

  const iconBtnSx = {
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: 1.5, color: 'text.secondary', transition: 'all 0.2s',
    '&:hover': { borderColor: getAccentColor(isDark), color: getAccentColor(isDark), bgcolor: getLimeAlpha(isDark, 0.06) },
  };

  return (
    <Box>
      {/* ── Back button ── */}
      <Button
        startIcon={isRTL ? null : <BackIcon sx={{ fontSize: 16 }} />}
        endIcon={isRTL ? <BackIcon sx={{ fontSize: 16, transform: 'scaleX(-1)' }} /> : null}
        onClick={() => navigate('/coach/dashboard/clients')}
        sx={{
          mb: 3, fontFamily: FONT, fontWeight: 800, letterSpacing: 1.5, fontSize: '0.68rem',
          color: 'text.disabled', p: 0,
          '&:hover': { color: getAccentColor(isDark), bgcolor: 'transparent' },
        }}
      >
        BACK TO CLIENTS
      </Button>

      {/* ── Profile Header ── */}
      <Paper
        sx={{
          ...getGlowStripe(isDark),
          p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider',
          bgcolor: 'background.paper', mb: 3, boxShadow: 'none',
        }}
      >
        {isLoadingClients ? (
          <Box sx={{ display: 'flex', gap: 3, alignItems: 'center' }}>
            <Skeleton variant="circular" width={80} height={80} sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="30%" height={32} sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
              <Skeleton variant="text" width="50%" sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
            </Box>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              {/* Avatar */}
              <Avatar
                sx={{
                  width: 80, height: 80,
                  bgcolor: getLimeAlpha(isDark, 0.12), color: getAccentColor(isDark),
                  fontSize: '1.8rem', fontWeight: 900, fontFamily: FONT,
                  border: `2px solid ${getLimeAlpha(isDark, 0.25)}`,
                  boxShadow: `0 0 24px ${getLimeAlpha(isDark, 0.15)}`,
                }}
              >
                {(client?.profile?.fullName || client?.username || '?')
                  .split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
              </Avatar>

              {/* Name + info */}
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
                  <Typography variant="h4" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: isRTL ? 0 : -0.5, lineHeight: 1 }}>
                    {client?.profile?.fullName || client?.username || 'Client Profile'}
                  </Typography>
                  <Chip
                    label={!client?.isRestricted ? 'ACTIVE' : 'INACTIVE'}
                    size="small"
                    sx={{
                      fontSize: '0.58rem', fontWeight: 800, fontFamily: FONT, letterSpacing: 1,
                      borderRadius: 1, height: 18,
                      bgcolor: !client?.isRestricted ? getLimeAlpha(isDark, 0.12) : 'rgba(255,255,255,0.05)',
                      color: !client?.isRestricted ? getAccentColor(isDark) : 'text.disabled',
                    }}
                  />
                </Box>
                <Typography variant="caption" sx={{ color: 'primary.main', fontSize: '0.62rem', fontWeight: 700, letterSpacing: 1.5, fontFamily: FONT, textTransform: 'uppercase' }}>
                  {client?.profile?.fitnessGoal || client?.profile?.goals || 'No goal set'}
                </Typography>

                {/* Contact info */}
                <Box sx={{ display: 'flex', gap: 2.5, mt: 1.5, flexWrap: 'wrap' }}>
                  {client?.email && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <EmailIcon sx={{ fontSize: 13, color: 'text.disabled' }} />
                      <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, fontSize: '0.68rem' }}>
                        {client.email}
                      </Typography>
                    </Box>
                  )}
                  {client?.profile?.phoneNumber && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <PhoneIcon sx={{ fontSize: 13, color: 'text.disabled' }} />
                      <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, fontSize: '0.68rem' }}>
                        {client.profile.phoneNumber}
                      </Typography>
                    </Box>
                  )}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <CalendarIcon sx={{ fontSize: 13, color: 'text.disabled' }} />
                    <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, fontSize: '0.68rem' }}>
                      Last check-in: {client?.lastLogDate ? new Date(client.lastLogDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '—'}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Box>

            {/* Actions */}
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Tooltip title="Edit Profile">
                <IconButton size="small" sx={iconBtnSx}>
                  <EditIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Tooltip>
              <Button
                variant="contained"
                startIcon={<CheckIcon />}
                onClick={() => navigate('/coach/dashboard/check-ins')}
                sx={{
                  bgcolor: getAccentColor(isDark), color: isDark ? '#0A0A0A' : 'white',
                  fontFamily: FONT, fontWeight: 900, letterSpacing: 1.5, fontSize: '0.72rem',
                  borderRadius: 1.5, boxShadow: `0 8px 20px ${getLimeAlpha(isDark, 0.25)}`,
                  '&:hover': { bgcolor: getAccentColor(isDark), boxShadow: `0 8px 28px ${getLimeAlpha(isDark, 0.4)}` },
                }}
              >
                VIEW CHECK-INS
              </Button>
            </Box>
          </Box>
        )}
      </Paper>

      {/* ── Stats Row ── */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2,1fr)', md: 'repeat(4,1fr)' }, gap: 2, mb: 3 }}>
        {(isLoadingClients || isLoadingLogs)
          ? [0, 1, 2, 3].map((i) => (
              <Skeleton key={i} variant="rounded" height={90} sx={{ borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.05) }} />
            ))
          : stats.map((stat, i) => (
              <StatCard key={i} {...stat} isDark={isDark} />
            ))
        }
      </Box>

      {/* ── Main Grid ── */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 320px' }, gap: 3 }}>

        {/* ── Left: Recent Workouts ── */}
        <Paper sx={{ ...getGlowStripe(isDark), borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', boxShadow: 'none', overflow: 'hidden' }}>
          <Box sx={{ p: 2.5, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <FitnessIcon sx={{ fontSize: 18, color: getAccentColor(isDark) }} />
              <SectionLabel sx={{ mb: 0 }}>Recent Workouts</SectionLabel>
            </Box>
            <Button
              size="small"
              onClick={() => navigate('/coach/dashboard/workouts')}
              sx={{
                fontFamily: FONT, fontWeight: 800, letterSpacing: 1.5, fontSize: '0.62rem',
                color: getAccentColor(isDark), border: `1px solid ${getLimeAlpha(isDark, 0.2)}`, borderRadius: 1.5,
                '&:hover': { bgcolor: getLimeAlpha(isDark, 0.06), borderColor: getLimeAlpha(isDark, 0.4) },
              }}
            >
              VIEW ALL
            </Button>
          </Box>

          <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}>
            {isLoadingLogs
              ? [0, 1, 2].map((i) => (
                  <Skeleton key={i} variant="rounded" height={60} sx={{ borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.05) }} />
                ))
              : recentWorkouts.length > 0
                ? recentWorkouts.map((w, i) => (
                    <Box
                      key={i}
                      sx={{
                        ...getGlowStripe(isDark),
                        p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider',
                        bgcolor: 'background.default', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        transition: 'border-color 0.2s',
                        '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
                      }}
                    >
                      <Box>
                        <Typography variant="caption" sx={{ color: getAccentColor(isDark), fontWeight: 800, letterSpacing: 1.5, fontSize: '0.6rem', fontFamily: FONT, display: 'block' }}>
                          {w.day.toUpperCase()}
                        </Typography>
                        <Typography variant="subtitle2" sx={{ fontWeight: 900, fontFamily: FONT, fontSize: '0.85rem', lineHeight: 1.3, mt: 0.3 }}>
                          {w.name}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                        <Typography variant="caption" sx={{ color: w.status === 'reviewed' ? getAccentColor(isDark) : 'text.disabled', fontSize: '0.62rem', fontFamily: FONT, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>
                          {w.status || 'pending'}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.62rem', fontFamily: FONT, minWidth: 60, textAlign: 'right' }}>
                          {w.date}
                        </Typography>
                      </Box>
                    </Box>
                  ))
                : (
                  <Box sx={{ py: 3, textAlign: 'center' }}>
                    <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, letterSpacing: 1 }}>
                      No workout logs found
                    </Typography>
                  </Box>
                )
            }
          </Box>
        </Paper>

        {/* ── Right: Nutrition Summary ── */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Paper sx={{ ...getGlowStripe(isDark), borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', boxShadow: 'none', overflow: 'hidden' }}>
            <Box sx={{ p: 2.5, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <NutritionIcon sx={{ fontSize: 18, color: '#f59e0b' }} />
              <SectionLabel sx={{ mb: 0 }}>Nutrition Today</SectionLabel>
            </Box>
            <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}>
              {isLoadingNutrition && [0, 1, 2, 3].map((i) => (
                <Skeleton key={i} variant="rounded" height={32} sx={{ borderRadius: 1, bgcolor: getLimeAlpha(isDark, 0.05) }} />
              ))}
              {!isLoadingNutrition && macros.map((macro, i) => (
                <Box key={i}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.8 }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, fontFamily: FONT, fontSize: '0.68rem', letterSpacing: 0.5 }}>
                      {macro.label}
                    </Typography>
                    <Typography variant="caption" sx={{ fontWeight: 900, fontFamily: FONT, color: macro.color }}>
                      {macro.value} {macro.unit}
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={macro.progress}
                    sx={{
                      height: 3, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.05)',
                      '& .MuiLinearProgress-bar': { bgcolor: macro.color, borderRadius: 2 },
                    }}
                  />
                </Box>
              ))}
              <Divider sx={{ my: 0.5, borderColor: 'divider' }} />
              <Button
                fullWidth size="small"
                onClick={() => navigate('/coach/dashboard/nutrition')}
                sx={{
                  fontFamily: FONT, fontWeight: 800, letterSpacing: 1.5, fontSize: '0.62rem',
                  color: 'text.disabled', border: '1px solid', borderColor: 'divider', borderRadius: 1.5,
                  '&:hover': { borderColor: getLimeAlpha(isDark, 0.3), color: getAccentColor(isDark), bgcolor: getLimeAlpha(isDark, 0.04) },
                }}
              >
                VIEW NUTRITION PLAN
              </Button>
            </Box>
          </Paper>

          {/* Progress Summary */}
          <Paper sx={{
            ...getGlowStripe(isDark),
            p: 2.5, borderRadius: 3,
            bgcolor: isDark ? getLimeAlpha(isDark, 0.03) : '#0f172a',
            border: `1px solid ${getLimeAlpha(isDark, 0.15)}`,
            boxShadow: 'none',
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              <TrendIcon sx={{ fontSize: 18, color: getAccentColor(isDark) }} />
              <SectionLabel sx={{ mb: 0, color: getAccentColor(isDark) }}>Progress</SectionLabel>
            </Box>
            {progressMetrics
              ? progressMetrics.map((item, i) => (
                  <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1, borderBottom: i < progressMetrics.length - 1 ? '1px solid rgba(255,255,255,0.06)' : 'none' }}>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontFamily: FONT, fontSize: '0.7rem', fontWeight: 700 }}>
                      {item.label}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Typography variant="caption" sx={{ color: 'white', fontFamily: FONT, fontWeight: 900, fontSize: '0.78rem' }}>
                        {item.value}
                      </Typography>
                      {item.change && (
                        <Typography variant="caption" sx={{ color: item.positive ? getAccentColor(isDark) : '#ef4444', fontFamily: FONT, fontWeight: 800, fontSize: '0.65rem' }}>
                          {item.change}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                ))
              : (
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', fontFamily: FONT, letterSpacing: 1 }}>
                  No progress data yet
                </Typography>
              )
            }
          </Paper>
        </Box>
      </Box>
    </Box>
  );
};

export default ClientProfile;