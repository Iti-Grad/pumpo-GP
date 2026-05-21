import React from 'react';
import {
  Box,
  Typography,
  Button,
  Tabs,
  Tab,
  useTheme,
  Avatar,
  Card,
  CardContent,
  IconButton,
  Chip,
  LinearProgress,
  Paper,
} from '@mui/material';
import {
  Add as AddIcon,
  FilterList as FilterIcon,
  FileDownload as ExportIcon,
  MoreVert as MoreIcon,
  Bolt,
  ChevronRight,
  ChevronLeft,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import DashboardSection from '../../components/dashboard/DashboardSection.jsx';
import ClientTable from '../../components/dashboard/ClientTable.jsx';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor, getGlowStripe, getLimeAlpha } from '../../theme/glowStripe';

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

const Clients = () => {
  const navigate = useNavigate();
  const [tab, setTab] = React.useState(0);
  const theme = useTheme();
  const { t, isRTL } = useLanguage();
  const isDark = theme.palette.mode === 'dark';

  const clientsData = [
    { name: 'Jordan Davies', email: 'jordan.d@athlete.com', status: 'ACTIVE', last: '2 hours ago', plan: 'ELITE PERFORMANCE' },
    { name: 'Sarah Miller', email: 's.miller@fitness.net', status: 'ACTIVE', last: 'Yesterday', plan: 'STRENGTH ONLY' },
    { name: 'Thomas Burke', email: 't.burke@webmail.com', status: 'INACTIVE', last: '14 days ago', plan: 'MAINTENANCE' },
    { name: 'Laura White', email: 'laura.w@pro.fitness', status: 'ACTIVE', last: '3 hours ago', plan: 'FAT LOSS PRO' },
    { name: 'Marcus Chen', email: 'm.chen@athlete.com', status: 'ACTIVE', last: '1 hour ago', plan: 'ELITE PERFORMANCE' },
    { name: 'Emma Johnson', email: 'e.johnson@fitness.net', status: 'ACTIVE', last: '5 hours ago', plan: 'FAT LOSS PRO' },
    { name: 'Ryan Scott', email: 'r.scott@webmail.com', status: 'INACTIVE', last: '7 days ago', plan: 'MAINTENANCE' },
    { name: 'Olivia Green', email: 'o.green@pro.fitness', status: 'ACTIVE', last: '22 minutes ago', plan: 'STRENGTH ONLY' },
    { name: 'David Wilson', email: 'd.wilson@athlete.com', status: 'ACTIVE', last: '4 hours ago', plan: 'ELITE PERFORMANCE' },
    { name: 'Sophia Martinez', email: 's.martinez@fitness.net', status: 'ACTIVE', last: '8 hours ago', plan: 'FAT LOSS PRO' },
    { name: 'James Thompson', email: 'j.thompson@webmail.com', status: 'INACTIVE', last: '5 days ago', plan: 'MAINTENANCE' },
    { name: 'Isabella Garcia', email: 'i.garcia@pro.fitness', status: 'ACTIVE', last: '1 hour ago', plan: 'ELITE PERFORMANCE' },
    { name: 'Michael Rodriguez', email: 'm.rodriguez@athlete.com', status: 'ACTIVE', last: '30 minutes ago', plan: 'STRENGTH ONLY' },
    { name: 'Mia Lopez', email: 'm.lopez@fitness.net', status: 'ACTIVE', last: '2 hours ago', plan: 'FAT LOSS PRO' },
    { name: 'Daniel Lee', email: 'd.lee@webmail.com', status: 'INACTIVE', last: '12 days ago', plan: 'MAINTENANCE' },
    { name: 'Charlotte Perez', email: 'c.perez@pro.fitness', status: 'ACTIVE', last: '6 hours ago', plan: 'ELITE PERFORMANCE' },
  ];

  const recentLogs = [
    { name: 'Sarah Miller', action: 'Logged Power A', time: '12m ago', color: getAccentColor(isDark) },
    { name: 'Marcus Thorne', action: 'Updated Weight', time: '1h ago', color: '#3b82f6' },
    { name: 'Jordan Davies', action: 'Started Session', time: '2h ago', color: '#f59e0b' },
  ];

  const iconBtnSx = {
  border: '1px solid',
  borderColor: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.1)',
  borderRadius: 1.5,
  color: 'text.secondary',
  transition: 'all 0.2s',
  '&:hover': {
    borderColor: getAccentColor(isDark),
    color: getAccentColor(isDark),
    bgcolor: getLimeAlpha(isDark, 0.06),
  },
};

  return (
    <Box>
      {/* ── Header ── */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 4 }}>
        <Box>
          <SectionLabel>Coach Dashboard</SectionLabel>
          <Typography variant="h4" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: isRTL ? 0 : -0.5, lineHeight: 1 }}>
            {t('coach.clients.management')}
          </Typography>
          <Typography variant="body2" color="text.disabled" sx={{ mt: 0.5, fontFamily: FONT, letterSpacing: 0.5 }}>
            {t('coach.clients.subtitle')}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/coach/dashboard/clients/add')}
          sx={{
            bgcolor: 'primary.main',
            color: isDark ? '#0A0A0A' : 'white',
            fontWeight: 900,
            fontFamily: FONT,
            letterSpacing: 1.5,
            fontSize: '0.72rem',
            borderRadius: 1.5,
            px: 3,
            py: 1.2,
            boxShadow: '0 8px 20px rgba(198,241,53,0.25)',
            '&:hover': {
              bgcolor: 'primary.main',
              boxShadow: '0 8px 28px rgba(198,241,53,0.4)',
            },
          }}
        >
          {t('coach.clients.add_client')}
        </Button>
      </Box>

      {/* ── Main Grid ── */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.5fr 0.8fr' }, gap: 4 }}>

        {/* Left: Client Table */}
        <Box>
          <DashboardSection>
            {/* Tabs + Actions */}
            <Box sx={{
              px: 2,
              py: 1.5,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid',
              borderColor: 'divider',
            }}>
              <Tabs
                value={tab}
                onChange={(e, v) => setTab(v)}
                sx={{
                  '& .MuiTab-root': {
                    fontWeight: 800,
                    fontSize: '0.7rem',
                    fontFamily: FONT,
                    letterSpacing: 1.5,
                    minWidth: 90,
                    color: 'text.disabled',
                  },
                  '& .Mui-selected': { color: 'primary.main !important' },
                  '& .MuiTabs-indicator': {
                    height: 2,
                    borderRadius: '2px 2px 0 0',
                    bgcolor: 'primary.main',
                    boxShadow: '0 0 8px rgba(198,241,53,0.6)',
                  },
                }}
              >
                <Tab label={t('coach.clients.all_clients')} />
                <Tab label={t('coach.clients.active')} />
                <Tab label={t('coach.clients.archived')} />
              </Tabs>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <IconButton size="small" sx={iconBtnSx}><FilterIcon fontSize="small" /></IconButton>
                <IconButton size="small" sx={iconBtnSx}><ExportIcon fontSize="small" /></IconButton>
              </Box>
            </Box>
            <ClientTable clients={clientsData} />
          </DashboardSection>
        </Box>

        {/* Right: Insights */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

          {/* Athlete Focus Card */}
          <Box
            sx={{
              ...getGlowStripe(isDark),
              p: 2.5,
              border: '1px solid rgba(198,241,53,0.1)',
              borderRadius: 3,
              bgcolor: isDark ? 'rgba(198,241,53,0.02)' : 'rgba(198,241,53,0.03)',
              transition: 'border-color 0.3s, box-shadow 0.3s',
              '&:hover': {
                borderColor: 'rgba(198,241,53,0.25)',
                boxShadow: '0 0 24px rgba(198,241,53,0.06)',
              },
            }}
            >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <SectionLabel sx={{ mb: 0 }}>{t('coach.clients.athlete_focus')}</SectionLabel>
              <IconButton size="small" sx={iconBtnSx}><MoreIcon sx={{ fontSize: 16 }} /></IconButton>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
              <Avatar
                sx={{
                  width: 52,
                  height: 52,
                  bgcolor: 'rgba(198,241,53,0.12)',
                  color: getAccentColor(isDark),
                  fontSize: '1rem',
                  fontWeight: 900,
                  fontFamily: FONT,
                  border: '1.5px solid rgba(198,241,53,0.25)',
                  boxShadow: '0 0 12px rgba(198,241,53,0.15)',
                }}
              >
                JD
              </Avatar>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: 0.5, lineHeight: 1.2 }}>
                  Jordan Davies
                </Typography>
                <Typography variant="caption" sx={{ color: 'primary.main', fontSize: '0.6rem', fontWeight: 700, letterSpacing: 1, fontFamily: FONT, textTransform: 'uppercase' }}>
                  Elite Performance • Phase 3
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5, mb: 3 }}>
              {[
                { label: 'AVG RPE', value: '8.4' },
                { label: 'SESSIONS', value: '12/15' },
              ].map((item, i) => (
                <Box
                  key={i}
                  sx={{
                    p: 1.5,
                    bgcolor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)',
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', display: 'block', mb: 0.5, fontSize: '0.6rem', letterSpacing: 1.5, fontFamily: FONT }}>
                    {item.label}
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 900, fontFamily: FONT, lineHeight: 1 }}>
                    {item.value}
                  </Typography>
                </Box>
              ))}
            </Box>

            <SectionLabel>Completion Rate</SectionLabel>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
              <LinearProgress
                variant="determinate"
                value={82}
                sx={{
                  flex: 1,
                  height: 4,
                  borderRadius: 2,
                  bgcolor: 'rgba(255,255,255,0.05)',
                  '& .MuiLinearProgress-bar': {
                    bgcolor: getAccentColor(isDark),
                    borderRadius: 2,
                    boxShadow: '0 0 8px rgba(198,241,53,0.5)',
                  },
                }}
              />
              <Typography variant="caption" sx={{ fontWeight: 900, fontFamily: FONT, color: getAccentColor(isDark), fontSize: '0.75rem' }}>
                82%
              </Typography>
            </Box>

            <Button
              fullWidth
              endIcon={isRTL ? <ChevronLeft sx={{ fontSize: 14 }} /> : <ChevronRight sx={{ fontSize: 14 }} />}
              sx={{
                border: '1px solid rgba(198,241,53,0.2)',
                borderRadius: 1.5,
                fontWeight: 800,
                fontFamily: FONT,
                letterSpacing: 1.5,
                fontSize: '0.65rem',
                color: getAccentColor(isDark),
                py: 1,
                '&:hover': {
                  bgcolor: 'rgba(198,241,53,0.06)',
                  borderColor: 'rgba(198,241,53,0.4)',
                },
              }}
            >
              {t('coach.clients.view_profile')}
            </Button>
          </Box>

          {/* Coach Insight Card */}
          <Box
            sx={{
              ...getGlowStripe(isDark),
              p: 2.5,
              borderRadius: 3,
              bgcolor: isDark ? 'rgba(198,241,53,0.03)' : '#0f172a',
              border: '1px solid rgba(198,241,53,0.15)',
              color: 'white',
              transition: 'border-color 0.3s, box-shadow 0.3s',
              '&:hover': {
                borderColor: 'rgba(198,241,53,0.35)',
                boxShadow: '0 0 24px rgba(198,241,53,0.07)',
              },
            }}
            >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              <Box sx={{ p: 0.7, bgcolor: getAccentColor(isDark), borderRadius: 1.5, display: 'flex' }}>
                <Bolt sx={{ color: isDark ? '#0A0A0A' : 'white', fontSize: 16 }} />
              </Box>
              <Typography variant="caption" sx={{ fontWeight: 800, letterSpacing: 1.5, fontSize: '0.62rem', fontFamily: FONT, textTransform: 'uppercase', color: getAccentColor(isDark) }}>
                {t('coach.clients.insight')}
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ opacity: 0.75, lineHeight: 1.7, fontSize: '0.82rem' }}>
              Thomas Burke has missed 3 consecutive check-ins. His current protocol may need adjustment.
            </Typography>
            <Button
              size="small"
              sx={{
                mt: 2,
                color: getAccentColor(isDark),
                fontWeight: 800,
                fontSize: '0.65rem',
                letterSpacing: 1.5,
                fontFamily: FONT,
                textTransform: 'uppercase',
                p: 0,
                '&:hover': { bgcolor: 'transparent', opacity: 0.8 },
              }}
            >
              {t('coach.clients.flag_athlete')}
            </Button>
          </Box>

          {/* Recent Logs */}
          <Box
            sx={{
              ...getGlowStripe(isDark),
              p: 2.5,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 3,
              transition: 'border-color 0.3s',
              '&:hover': { borderColor: 'rgba(198,241,53,0.2)' },
            }}
            >
            <SectionLabel>{t('coach.clients.recent_logs')}</SectionLabel>
            {recentLogs.map((log, i) => (
              <Box
                key={i}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  py: 1,
                  borderBottom: i < recentLogs.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                }}
              >
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: log.color, boxShadow: `0 0 6px ${log.color}80`, flexShrink: 0 }} />
                <Box sx={{ flex: 1 }}>
                  <Typography variant="caption" sx={{ fontWeight: 800, display: 'block', fontFamily: FONT, letterSpacing: 0.3 }}>
                    {log.name}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.6rem' }}>
                    {log.action}
                  </Typography>
                </Box>
                <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.disabled', fontSize: '0.6rem', fontFamily: FONT }}>
                  {log.time}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Clients;