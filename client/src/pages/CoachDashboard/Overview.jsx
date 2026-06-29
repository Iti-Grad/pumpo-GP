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
  People as PeopleIcon,
  NotificationsActive as CheckInIcon,
  TrendingUp as TrendingUpIcon,
} from '@mui/icons-material';
import StatCard from '../../components/coach-dashboard/overview/StatCard';
import ActivityList from '../../components/coach-dashboard/overview/ActivityList';
import QuickActions from '../../components/coach-dashboard/overview/QuickActions';
import DashboardSection from '../../components/coach-dashboard/DashboardSection';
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
import useClientsStore from '../../store/coach/clients/clientsStore';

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

  const clients = useClientsStore((state) => state.clients);
  const fetchClients = useClientsStore((state) => state.fetchClients);

  // fetch on mount
  useEffect(() => {
    fetchDashboardSummary();
    fetchRecentActivity();
    fetchClients({ page: 1, limit: 10 });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── stats — mapped from API response fields ──
  const newThisWeek = summary?.newCustomersLast7Days ?? 0;
  const stats = [
    {
      title: t('coach.overview.active_clients'),
      value: summary?.totalCustomers ?? '—',
      trend: newThisWeek > 0 ? `+${newThisWeek} new` : '—',
      icon: <PeopleIcon />,
    },
    {
      title: t('coach.overview.pending_checkins'),
      value: summary?.pendingLogs ?? '—',
      trend: t('buttons.priority'),
      color: theme.palette.error.main,
      icon: <CheckInIcon />,
    },
    {
      title: t('navbar.tooltips.notifications') || 'New This Week',
      value: summary?.newCustomersLast7Days ?? '—',
      trend: t('buttons.recent'),
      icon: <TrendingUpIcon />,
    },
  ];

  // ── activity — map API shape { userName, type, content, timestamp } → ActivityList shape ──
  const TYPE_COLOR = {
    workout:   getAccentColor(isDark),
    nutrition: '#f59e0b',
    payment:   '#3b82f6',
  };
  const activities = (recentActivity || []).map((a) => ({
    clientId: a.clientId || null,
    name:     a.userName || '—',
    action:   a.content  || '',
    time:     a.timestamp
      ? new Date(a.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      : '—',
    color:    TYPE_COLOR[a.type] || 'text.secondary',
    detail:   a.type ? a.type.charAt(0).toUpperCase() + a.type.slice(1) : '',
    type:     a.type || '',
  }));

  const actions = [
    { label: t('coach.overview.schedule_workout'), icon: <CalendarToday />, onClick: () => navigate('/coach/dashboard/workouts') },
    { label: t('coach.overview.schedule_nutrition'), icon: <AddIcon />, onClick: () => navigate('/coach/dashboard/nutrition') },
    { label: t('coach.overview.generate_report'), icon: <Assessment />, onClick: () => navigate('/coach/dashboard/reports') },
  ];

  // ── top athletes — real clients ──
  const ATHLETE_COLORS = [getAccentColor(isDark), '#3b82f6', '#f59e0b'];
  const topAthletes = clients.slice(0, 3).map((c, i) => ({
    initials: (c.profile?.fullName || c.username || '?').split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase(),
    name: c.profile?.fullName || c.username || c.email || '—',
    metric: !c.isRestricted ? 'Active' : 'Inactive',
    color: ATHLETE_COLORS[i],
  }));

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
              : activities.length > 0
                ? <ActivityList activities={activities} />
                : (
                  <Box sx={{ p: 3, textAlign: 'center' }}>
                    <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, letterSpacing: 1 }}>
                      No recent activity
                    </Typography>
                  </Box>
                )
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
            <SectionLabel>Your Athletes</SectionLabel>
            {topAthletes.length === 0 && (
              <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, letterSpacing: 1 }}>
                No clients yet
              </Typography>
            )}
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
                {t('coach.overview.priority_description')}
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