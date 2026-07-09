import { useEffect } from 'react';
import {
  Box, Typography, Button, Skeleton, Divider,
  Table, TableBody, TableCell, TableHead, TableRow,
  useTheme, Chip,
} from '@mui/material';
import {
  Print as PrintIcon,
  People as PeopleIcon,
  NotificationsActive as CheckInIcon,
  TrendingUp as TrendingUpIcon,
  FitnessCenter as WorkoutIcon,
  Restaurant as NutritionIcon,
  Payment as PaymentIcon,
} from '@mui/icons-material';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor, getLimeAlpha, getGlowStripe, FONT } from '../../theme/glowStripe';
import SectionLabel from '../../components/ui/SectionLabel';
import EmptyState from '../../components/ui/EmptyState';
import {
  useDashboardSummary,
  useRecentActivity,
  useIsLoadingSummary,
  useIsLoadingActivity,
  useFetchDashboardSummary,
  useFetchRecentActivity,
} from '../../store/coach/overview/overviewSelectors';
import useClientsStore from '../../store/coach/clients/clientsStore';


const SummaryCard = ({ icon, label, value, color, isDark }) => (
  <Box
    sx={{
      ...getGlowStripe(isDark),
      p: 2.5,
      borderRadius: 3,
      border: '1px solid',
      borderColor: 'divider',
      bgcolor: 'background.paper',
      display: 'flex',
      alignItems: 'center',
      gap: 2,
      transition: 'border-color 0.25s',
      '&:hover': { borderColor: `${color}40` },
    }}
  >
    <Box
      sx={{
        width: 42,
        height: 42,
        borderRadius: 2,
        bgcolor: `${color}18`,
        border: `1px solid ${color}30`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color,
        flexShrink: 0,
      }}
    >
      {icon}
    </Box>
    <Box>
      <Typography
        variant="caption"
        sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 1.5, fontSize: '0.58rem', fontFamily: FONT, textTransform: 'uppercase', display: 'block' }}
      >
        {label}
      </Typography>
      <Typography variant="h4" sx={{ fontWeight: 900, fontFamily: FONT, lineHeight: 1, letterSpacing: -1 }}>
        {value ?? '—'}
      </Typography>
    </Box>
  </Box>
);

const TYPE_META = {
  workout:   { label: 'Workout',   color: null,      icon: <WorkoutIcon sx={{ fontSize: 13 }} /> },
  nutrition: { label: 'Nutrition', color: '#f59e0b', icon: <NutritionIcon sx={{ fontSize: 13 }} /> },
  payment:   { label: 'Payment',   color: '#3b82f6', icon: <PaymentIcon sx={{ fontSize: 13 }} /> },
};

export default function Reports() {
  const theme = useTheme();
  const { t, isRTL } = useLanguage();
  const isDark = theme.palette.mode === 'dark';
  const accent = getAccentColor(isDark);

  const fetchSummary = useFetchDashboardSummary();
  const fetchActivity = useFetchRecentActivity();
  const summary = useDashboardSummary();
  const recentActivity = useRecentActivity();
  const isLoadingSummary = useIsLoadingSummary();
  const isLoadingActivity = useIsLoadingActivity();

  const clients = useClientsStore((s) => s.clients);
  const isLoadingClients = useClientsStore((s) => s.isLoadingClients);
  const fetchClients = useClientsStore((s) => s.fetchClients);

  useEffect(() => {
    fetchSummary();
    fetchActivity();
    fetchClients({ page: 1, limit: 50 });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const summaryCards = [
    { icon: <PeopleIcon sx={{ fontSize: 18 }} />,    label: t('coach.overview.active_clients'),   value: summary?.totalCustomers,           color: accent },
    { icon: <TrendingUpIcon sx={{ fontSize: 18 }} />, label: 'New This Week',                      value: summary?.newCustomersLast7Days,     color: '#3b82f6' },
    { icon: <CheckInIcon sx={{ fontSize: 18 }} />,   label: t('coach.overview.pending_checkins'), value: summary?.pendingLogs,               color: theme.palette.error.main },
    { icon: <WorkoutIcon sx={{ fontSize: 18 }} />,   label: 'Active Plans',                       value: summary?.activePlansCount,          color: '#f59e0b' },
  ];

  const cellSx = {
    fontFamily: FONT,
    fontSize: '0.8rem',
    fontWeight: 600,
    borderColor: 'divider',
    textAlign: isRTL ? 'right' : 'left',
  };

  const headSx = {
    ...cellSx,
    fontWeight: 900,
    fontSize: '0.6rem',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: 'text.disabled',
    pb: 1,
  };

  return (
    <Box dir={isRTL ? 'rtl' : 'ltr'}>
      {/* ── Header ── */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          flexDirection: isRTL ? 'row-reverse' : 'row',
          mb: 4,
        }}
      >
        <Box sx={{ textAlign: isRTL ? 'right' : 'left' }}>
          <SectionLabel>{t('coach.dashboard')}</SectionLabel>
          <Typography variant="h4" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: isRTL ? 0 : -0.5, lineHeight: 1 }}>
            {t('coach.overview.generate_report')}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, letterSpacing: 0.5 }}>
            {new Date().toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </Typography>
        </Box>

        <Button
          startIcon={<PrintIcon />}
          onClick={() => window.print()}
          sx={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: '0.72rem',
            letterSpacing: 1.5,
            borderRadius: 1.5,
            px: 2.5,
            border: '1px solid',
            borderColor: 'divider',
            color: 'text.secondary',
            '&:hover': { borderColor: accent, color: accent, bgcolor: getLimeAlpha(isDark, 0.06) },
          }}
        >
          {t('coach.overview.generate_report')}
        </Button>
      </Box>

      {/* ── Summary Cards ── */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 2.5, mb: 5 }}>
        {isLoadingSummary
          ? [0, 1, 2, 3].map((i) => <Skeleton key={i} variant="rounded" height={88} sx={{ borderRadius: 3, bgcolor: getLimeAlpha(isDark, 0.05) }} />)
          : summaryCards.map((card) => (
              <SummaryCard key={card.label} {...card} isDark={isDark} />
            ))
        }
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' }, gap: 4 }}>

        {/* ── Recent Activity ── */}
        <Box>
          <SectionLabel sx={{ textAlign: isRTL ? 'right' : 'left' }}>{t('coach.overview.activity_feed')}</SectionLabel>
          <Box sx={{ ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3, overflow: 'hidden', bgcolor: 'background.paper' }}>
            {isLoadingActivity
              ? [0, 1, 2, 3].map((i) => (
                  <Box key={i} sx={{ display: 'flex', gap: 2, p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Skeleton variant="circular" width={32} height={32} sx={{ bgcolor: getLimeAlpha(isDark, 0.05), flexShrink: 0 }} />
                    <Box sx={{ flex: 1 }}>
                      <Skeleton variant="text" width="55%" sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
                      <Skeleton variant="text" width="35%" sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
                    </Box>
                  </Box>
                ))
              : recentActivity?.length > 0
                ? recentActivity.map((a, i) => {
                    const meta = TYPE_META[a.type] || { label: a.type, color: 'text.secondary', icon: null };
                    const color = meta.color || accent;
                    return (
                      <Box
                        key={i}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1.5,
                          px: 2,
                          py: 1.5,
                          flexDirection: isRTL ? 'row-reverse' : 'row',
                          borderBottom: i < recentActivity.length - 1 ? '1px solid' : 'none',
                          borderColor: 'divider',
                        }}
                      >
                        <Box
                          sx={{
                            width: 30,
                            height: 30,
                            borderRadius: 1.5,
                            bgcolor: `${color}18`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color,
                            flexShrink: 0,
                          }}
                        >
                          {meta.icon}
                        </Box>
                        <Box sx={{ flex: 1, textAlign: isRTL ? 'right' : 'left' }}>
                          <Typography sx={{ fontWeight: 700, fontSize: '0.8rem', fontFamily: FONT, lineHeight: 1.2 }}>
                            {a.userName || '—'}
                          </Typography>
                          <Typography sx={{ color: 'text.disabled', fontSize: '0.68rem', fontFamily: FONT }}>
                            {a.content || ''}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: isRTL ? 'flex-start' : 'flex-end', gap: 0.5, flexShrink: 0 }}>
                          <Chip
                            label={meta.label}
                            size="small"
                            sx={{ height: 18, fontSize: '0.55rem', fontWeight: 800, fontFamily: FONT, bgcolor: `${color}15`, color, borderRadius: 1, letterSpacing: 0.5 }}
                          />
                          <Typography sx={{ color: 'text.disabled', fontSize: '0.6rem', fontFamily: FONT }}>
                            {a.timestamp ? new Date(a.timestamp).toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { month: 'short', day: 'numeric' }) : ''}
                          </Typography>
                        </Box>
                      </Box>
                    );
                  })
                : <EmptyState compact title={t('common.empty.no_activity')} />
            }
          </Box>
        </Box>

        {/* ── Client Roster ── */}
        <Box>
          <SectionLabel sx={{ textAlign: isRTL ? 'right' : 'left' }}>{t('coach.clients.management')}</SectionLabel>
          <Box sx={{ ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3, overflow: 'hidden', bgcolor: 'background.paper' }}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)' }}>
                  <TableCell sx={headSx}>{t('coach.clients.client_name')}</TableCell>
                  <TableCell sx={headSx}>{t('coach.clients.status')}</TableCell>
                  <TableCell sx={{ ...headSx, textAlign: isRTL ? 'left' : 'right' }}>{t('coach.clients.last_checkin')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {isLoadingClients
                  ? [0, 1, 2].map((i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={3} sx={{ py: 1.5, border: 0 }}>
                          <Skeleton variant="text" sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
                        </TableCell>
                      </TableRow>
                    ))
                  : clients.length === 0
                    ? (
                      <TableRow>
                        <TableCell colSpan={3} sx={{ border: 0, py: 0 }}>
                          <EmptyState title={t('common.empty.no_clients')} subtitle={t('common.empty.no_clients_subtitle')} />
                        </TableCell>
                      </TableRow>
                    )
                  : clients.map((c) => {
                      const name = c.profile?.fullName || c.username || c.email || '—';
                      const active = !c.isRestricted;
                      return (
                        <TableRow
                          key={c._id}
                          sx={{ '&:hover': { bgcolor: getLimeAlpha(isDark, 0.02) }, '&:last-child td': { border: 0 } }}
                        >
                          <TableCell sx={cellSx}>{name}</TableCell>
                          <TableCell sx={cellSx}>
                            <Chip
                              label={active ? t('coach.clients.status_active') : t('coach.clients.status_inactive')}
                              size="small"
                              sx={{
                                height: 18,
                                fontSize: '0.55rem',
                                fontWeight: 800,
                                fontFamily: FONT,
                                letterSpacing: 0.5,
                                bgcolor: active ? `${accent}18` : 'error.dark',
                                color: active ? accent : 'error.light',
                                borderRadius: 1,
                              }}
                            />
                          </TableCell>
                          <TableCell sx={{ ...cellSx, textAlign: isRTL ? 'left' : 'right', color: 'text.disabled' }}>
                            {c.lastCheckIn
                              ? new Date(c.lastCheckIn).toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { month: 'short', day: 'numeric' })
                              : '—'
                            }
                          </TableCell>
                        </TableRow>
                      );
                    })
                }
              </TableBody>
            </Table>
          </Box>
        </Box>

      </Box>

      {/* ── Footer note ── */}
      <Divider sx={{ my: 4, borderColor: 'divider' }} />
      <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, letterSpacing: 1, display: 'block', textAlign: isRTL ? 'right' : 'left' }}>
        {t('coach.overview.ai_intelligence')} · {new Date().getFullYear()}
      </Typography>
    </Box>
  );
}
