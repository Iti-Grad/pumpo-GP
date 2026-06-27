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

  // ── get client from store ──
  const clients = useClientsStore((state) => state.clients);
  const isLoadingClients = useClientsStore((state) => state.isLoadingClients);
  const fetchClients = useClientsStore((state) => state.fetchClients);

  useEffect(() => {
    if (clients.length === 0) {
      fetchClients({ page: 1, limit: 50 });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const client = clients.find((c) => c._id === id || c.id === id);

  // ── static stats — will come from backend later ──
  const stats = [
    { label: 'Sessions Completed', value: '24', sub: 'This month', color: getAccentColor(isDark) },
    { label: 'Avg RPE', value: '7.8', sub: 'Last 7 sessions' },
    { label: 'Check-in Rate', value: '91%', sub: '4-week average', color: '#3b82f6' },
    { label: 'Streak', value: '12d', sub: 'Current streak', color: '#f59e0b' },
  ];

  const recentWorkouts = [
    { day: 'Monday', name: 'Primary — Power A', sets: 4, rpe: 8, date: '2 days ago' },
    { day: 'Wednesday', name: 'Hypertrophy — Push', sets: 5, rpe: 7, date: '4 days ago' },
    { day: 'Friday', name: 'Mobility + Recovery', sets: 3, rpe: 5, date: '6 days ago' },
  ];

  const macros = [
    { label: 'Calories', value: '2,850', unit: 'kcal', progress: 88, color: getAccentColor(isDark) },
    { label: 'Protein', value: '220', unit: 'g', progress: 94, color: '#3b82f6' },
    { label: 'Carbs', value: '310', unit: 'g', progress: 76, color: '#f59e0b' },
    { label: 'Fats', value: '80', unit: 'g', progress: 82, color: '#a855f7' },
  ];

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
                {(client?.fullName || client?.name || 'JD')
                  .split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
              </Avatar>

              {/* Name + info */}
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
                  <Typography variant="h4" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: isRTL ? 0 : -0.5, lineHeight: 1 }}>
                    {client?.fullName || client?.name || 'Client Profile'}
                  </Typography>
                  <Chip
                    label={client?.status === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE'}
                    size="small"
                    sx={{
                      fontSize: '0.58rem', fontWeight: 800, fontFamily: FONT, letterSpacing: 1,
                      borderRadius: 1, height: 18,
                      bgcolor: client?.status === 'ACTIVE' ? getLimeAlpha(isDark, 0.12) : 'rgba(255,255,255,0.05)',
                      color: client?.status === 'ACTIVE' ? getAccentColor(isDark) : 'text.disabled',
                    }}
                  />
                </Box>
                <Typography variant="caption" sx={{ color: 'primary.main', fontSize: '0.62rem', fontWeight: 700, letterSpacing: 1.5, fontFamily: FONT, textTransform: 'uppercase' }}>
                  {client?.plan || client?.planType || 'Standard Plan'} • Phase 3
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
                      Last check-in: {client?.lastCheckIn || client?.last || '—'}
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
        {isLoadingClients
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
            {recentWorkouts.map((w, i) => (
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
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', display: 'block', fontSize: '0.58rem', letterSpacing: 1, fontFamily: FONT }}>SETS</Typography>
                    <Typography variant="subtitle2" sx={{ fontWeight: 900, fontFamily: FONT }}>{w.sets}</Typography>
                  </Box>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', display: 'block', fontSize: '0.58rem', letterSpacing: 1, fontFamily: FONT }}>RPE</Typography>
                    <Typography variant="subtitle2" sx={{ fontWeight: 900, fontFamily: FONT, color: w.rpe >= 8 ? '#ef4444' : w.rpe >= 6 ? '#f59e0b' : getAccentColor(isDark) }}>{w.rpe}</Typography>
                  </Box>
                  <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.62rem', fontFamily: FONT, minWidth: 60, textAlign: 'right' }}>
                    {w.date}
                  </Typography>
                </Box>
              </Box>
            ))}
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
              {macros.map((macro, i) => (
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
            {[
              { label: 'Body Weight', value: '84.2 kg', change: '-1.3 kg', positive: true },
              { label: 'Body Fat %', value: '14.1%', change: '-0.8%', positive: true },
              { label: '1RM Squat', value: '140 kg', change: '+5 kg', positive: true },
            ].map((item, i) => (
              <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1, borderBottom: i < 2 ? '1px solid rgba(255,255,255,0.06)' : 'none' }}>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontFamily: FONT, fontSize: '0.7rem', fontWeight: 700 }}>
                  {item.label}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Typography variant="caption" sx={{ color: 'white', fontFamily: FONT, fontWeight: 900, fontSize: '0.78rem' }}>
                    {item.value}
                  </Typography>
                  <Typography variant="caption" sx={{ color: item.positive ? getAccentColor(isDark) : '#ef4444', fontFamily: FONT, fontWeight: 800, fontSize: '0.65rem' }}>
                    {item.change}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Paper>
        </Box>
      </Box>
    </Box>
  );
};

export default ClientProfile;