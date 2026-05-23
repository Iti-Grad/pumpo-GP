import { useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Avatar,
  Chip,
  Button,
  Skeleton,
  useTheme,
} from '@mui/material';
import {
  Add as AddIcon,
  Bolt as BoltIcon,
  CalendarToday,
  Assessment,
  ChevronRight,
  ChevronLeft,
} from '@mui/icons-material';
import StatCard from '../../components/dashboard/StatCard';
import ActivityList from '../../components/dashboard/ActivityList';
import QuickActions from '../../components/dashboard/QuickActions';
import DashboardSection from '../../components/dashboard/DashboardSection';
import { useLanguage } from '../../context/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { getAccentColor, getLimeAlpha, getGlowStripe } from '../../theme/glowStripe';
import {
  useDashboardSummary,
  useRecentActivity,
  useIsLoadingSummary,
  useIsLoadingActivity,
  useFetchDashboardSummary,
  useFetchRecentActivity,
} from '../../store/coach/overview/overviewSelectors';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const SectionLabel = ({ children, sx = {} }) => (
  <Typography
    variant="caption"
    sx={{
      fontWeight: 800,
      color: 'text.disabled',
      letterSpacing: 2.5,
      fontSize: '0.62rem',
      fontFamily: FONT,
      textTransform: 'uppercase',
      display: 'block',
      mb: 1.5,
      ...sx,
    }}
  >
    {children}
  </Typography>
);

const Overview = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { t, isRTL } = useLanguage();
  const isDark = theme.palette.mode === 'dark';

  // ── store ──
  const fetchDashboardSummary = useFetchDashboardSummary();
  const fetchRecentActivity = useFetchRecentActivity();
  const summary = useDashboardSummary();
  const recentActivity = useRecentActivity();
  const isLoadingSummary = useIsLoadingSummary();
  const isLoadingActivity = useIsLoadingActivity();

  // fetch on mount
  useEffect(() => {
    fetchDashboardSummary();
    fetchRecentActivity();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── stats — من الـ API لو موجودة، fallback للـ hardcoded ──
  const stats = [
    {
      title: t('coach.overview.active_clients'),
      value: summary?.activeClients ?? '—',
      trend: summary?.clientsTrend ?? '+0%',
      progress: summary?.clientsProgress ?? 0,
    },
    {
      title: t('coach.overview.pending_checkins'),
      value: summary?.pendingCheckIns ?? '—',
      trend: t('buttons.priority'),
      color: theme.palette.error.main,
      progress: summary?.checkInsProgress ?? 0,
    },
    {
      title: t('navbar.tooltips.notifications') || 'Notifications',
      value: summary?.notifications ?? '—',
      trend: t('buttons.recent'),
    },
  ];

  // ── activity — من الـ API لو موجودة، fallback للـ hardcoded ──
  const activities = recentActivity.length > 0 ? recentActivity : [
    { name: 'Jordan Hayes', action: 'completed Leg Power B session', time: '25 minutes ago', detail: '115% intensity target met', color: 'success.main' },
    { name: 'Sarah Miller', action: 'missed Morning Macro Check-in', time: '2 hours ago', detail: 'Streak broken (12 days)', color: 'error.main' },
    { name: 'Marcus Chen', action: 'sent a message about Supplement Protocol', time: '4 hours ago', detail: 'Need clarification on magnesium dose...', color: 'primary.main' },
  ];

  const actions = [
    { label: t('coach.overview.onboard_client'), icon: <AddIcon />, variant: 'contained', onClick: () => navigate('/coach/dashboard/clients/add') },
    { label: t('coach.overview.schedule_workout'), icon: <CalendarToday /> },
    { label: t('coach.overview.generate_report'), icon: <Assessment /> },
  ];

  const topAthletes = [
    { initials: 'JH', name: 'Jordan Hayes', metric: '115% intensity', color: getAccentColor(isDark) },
    { initials: 'SM', name: 'Sarah Miller', metric: '95% adherence', color: '#3b82f6' },
    { initials: 'MC', name: 'Marcus Chen', metric: '88% completion', color: '#f59e0b' },
  ];

  return (
    <Box>
      {/* ── Header ── */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 4 }}>
        <Box>
          <SectionLabel>Coach Dashboard</SectionLabel>
          <Typography
            variant="h4"
            sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: isRTL ? 0 : -0.5, lineHeight: 1, textAlign: isRTL ? 'right' : 'left' }}
          >
            {t('sidebar.overview')}
          </Typography>
        </Box>

        {/* Live indicator */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box
            sx={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              bgcolor: getAccentColor(isDark),
              boxShadow: `0 0 8px ${getAccentColor(isDark)}`,
              animation: 'pulse 2s infinite',
              '@keyframes pulse': {
                '0%, 100%': { opacity: 1 },
                '50%': { opacity: 0.4 },
              },
            }}
          />
          <Typography
            variant="caption"
            sx={{ fontWeight: 800, fontSize: '0.62rem', letterSpacing: 2, color: getAccentColor(isDark), fontFamily: FONT, textTransform: 'uppercase' }}
          >
            Live
          </Typography>
        </Box>
      </Box>

      {/* ── Stat Cards ── */}
      <Box
        sx={{
          display: 'grid',
          gap: 3,
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2,1fr)', md: 'repeat(3,1fr)' },
          mb: 5,
        }}
      >
        {isLoadingSummary
          ? [0, 1, 2].map((i) => (
              <Skeleton key={i} variant="rounded" height={120} sx={{ borderRadius: 3, bgcolor: getLimeAlpha(isDark, 0.05) }} />
            ))
          : stats.map((stat, i) => <StatCard key={i} {...stat} />)
        }
      </Box>

      {/* ── Main Two-Column ── */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 4 }}>

        {/* Left: Activity Feed + Top Performers */}
        <Box>
          <DashboardSection title={t('coach.overview.activity_feed')} actionLabel={t('buttons.view_all')}>
            {isLoadingActivity
              ? [0, 1, 2].map((i) => (
                  <Box key={i} sx={{ display: 'flex', gap: 2, p: 2 }}>
                    <Skeleton variant="circular" width={44} height={44} sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
                    <Box sx={{ flex: 1 }}>
                      <Skeleton variant="text" width="60%" sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
                      <Skeleton variant="text" width="40%" sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
                    </Box>
                  </Box>
                ))
              : <ActivityList activities={activities} />
            }
          </DashboardSection>

          {/* Top Performers */}
          <Box
            sx={{
              ...getGlowStripe(isDark),
              mt: 3,
              p: 2.5,
              border: `1px solid ${getLimeAlpha(isDark, 0.1)}`,
              borderRadius: 3,
              bgcolor: isDark ? getLimeAlpha(isDark, 0.02) : getLimeAlpha(isDark, 0.03),
              transition: 'border-color 0.3s',
              '&:hover': { borderColor: getLimeAlpha(isDark, 0.25) },
            }}
          >
            <SectionLabel>Top Performers This Week</SectionLabel>
            {topAthletes.map((a, i) => (
              <Box
                key={i}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  py: 1,
                  borderBottom: i < topAthletes.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                }}
              >
                <Avatar sx={{ width: 30, height: 30, bgcolor: `${a.color}18`, color: a.color, fontSize: '0.65rem', fontWeight: 800, border: `1px solid ${a.color}30`, fontFamily: FONT }}>
                  {a.initials}
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="caption" sx={{ fontWeight: 800, display: 'block', fontFamily: FONT, letterSpacing: 0.3 }}>{a.name}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.6rem' }}>{a.metric}</Typography>
                </Box>
                <Chip
                  label={`#${i + 1}`}
                  size="small"
                  sx={{ height: 18, fontSize: '0.6rem', fontWeight: 800, fontFamily: FONT, bgcolor: `${a.color}15`, color: a.color, borderRadius: 1 }}
                />
              </Box>
            ))}
          </Box>
        </Box>

        {/* Right: Quick Actions + Insight */}
        <Box>
          <Box sx={{ mb: 3 }}>
            <SectionLabel sx={{ textAlign: isRTL ? 'right' : 'left' }}>
              {t('coach.overview.quick_actions')}
            </SectionLabel>
            <QuickActions actions={actions} />
          </Box>

          <SectionLabel sx={{ textAlign: isRTL ? 'right' : 'left' }}>
            {t('coach.clients.insight') || 'Insight'}
          </SectionLabel>
          <Card
            sx={{
              bgcolor: isDark ? getLimeAlpha(isDark, 0.03) : '#0f172a',
              color: 'white',
              borderRadius: 3,
              border: `1px solid ${getLimeAlpha(isDark, 0.15)}`,
              boxShadow: 'none',
              transition: 'border-color 0.3s, box-shadow 0.3s',
              '&:hover': { borderColor: getLimeAlpha(isDark, 0.35), boxShadow: `0 0 24px ${getLimeAlpha(isDark, 0.07)}` },
            }}
          >
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <Box sx={{ p: 0.7, bgcolor: getAccentColor(isDark), borderRadius: 1.5, display: 'flex' }}>
                  <BoltIcon sx={{ color: isDark ? '#0A0A0A' : 'white', fontSize: 16 }} />
                </Box>
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 800, letterSpacing: 1.5, fontSize: '0.65rem', fontFamily: FONT, textTransform: 'uppercase', color: getAccentColor(isDark) }}
                >
                  {t('coach.overview.priority_target')}
                </Typography>
              </Box>

              <Typography variant="body2" sx={{ opacity: 0.75, lineHeight: 1.7, fontSize: '0.82rem' }}>
                {t('coach.overview.priority_target_text')}
              </Typography>

              <Button
                size="small"
                endIcon={isRTL ? <ChevronLeft sx={{ fontSize: 14 }} /> : <ChevronRight sx={{ fontSize: 14 }} />}
                sx={{
                  mt: 2,
                  color: isDark ? getAccentColor(isDark) : 'white',
                  fontWeight: 800,
                  fontSize: '0.65rem',
                  letterSpacing: 1.5,
                  fontFamily: FONT,
                  textTransform: 'uppercase',
                  p: 0,
                  '&:hover': { bgcolor: 'transparent', opacity: 0.8 },
                }}
              >
                View Profile
              </Button>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  );
};

export default Overview;