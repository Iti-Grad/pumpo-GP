import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Tabs,
  Tab,
  useTheme,
  Avatar,
  IconButton,
  LinearProgress,
  Skeleton,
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

const Clients = () => {
  const navigate = useNavigate();
  const [tab, setTab] = React.useState(0);
  const theme = useTheme();
  const { t, isRTL } = useLanguage();
  const isDark = theme.palette.mode === 'dark';

  // ── store ──
  const clients = useClientsStore((state) => state.clients);
  const pagination = useClientsStore((state) => state.pagination);
  const selectedClient = useClientsStore((state) => state.selectedClient);
  const isLoadingClients = useClientsStore((state) => state.isLoadingClients);
  const fetchClients = useClientsStore((state) => state.fetchClients);

  // ── local search/filter state ──
  const [page, setPage] = useState(1);

  // fetch on mount and when tab/page changes
  useEffect(() => {
    const statusMap = ['', 'ACTIVE', 'INACTIVE'];
    fetchClients({ status: statusMap[tab], page, limit: 5 });
  }, [tab, page]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── recent logs — hardcoded for now ──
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

  // ── athlete focus — first client or selected client for now ──
  const focusedAthlete = selectedClient || clients?.[0];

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
            {pagination?.totalDocs
              ? `${pagination.totalDocs} athletes in your roster`
              : t('coach.clients.subtitle')}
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
            '&:hover': { bgcolor: 'primary.main', boxShadow: '0 8px 28px rgba(198,241,53,0.4)' },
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
            <Box sx={{
              px: 2, py: 1.5,
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              borderBottom: '1px solid', borderColor: 'divider',
            }}>
              <Tabs
                value={tab}
                onChange={(e, v) => { setTab(v); setPage(1); }}
                sx={{
                  '& .MuiTab-root': { fontWeight: 800, fontSize: '0.7rem', fontFamily: FONT, letterSpacing: 1.5, minWidth: 90, color: 'text.disabled' },
                  '& .Mui-selected': { color: 'primary.main !important' },
                  '& .MuiTabs-indicator': { height: 2, borderRadius: '2px 2px 0 0', bgcolor: 'primary.main', boxShadow: '0 0 8px rgba(198,241,53,0.6)' },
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

            {isLoadingClients
              ? [0, 1, 2, 3, 4].map((i) => (
                  <Box key={i} sx={{ display: 'flex', gap: 2, p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Skeleton variant="circular" width={36} height={36} sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
                    <Box sx={{ flex: 1 }}>
                      <Skeleton variant="text" width="40%" sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
                      <Skeleton variant="text" width="60%" sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
                    </Box>
                  </Box>
                ))
              : <ClientTable
                  clients={clients}
                  page={page}
                  totalPages={pagination?.totalPages || 1}
                  onPageChange={setPage}
                  useBackendPagination
                />
            }
          </DashboardSection>
        </Box>

        {/* Right: Insights */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

          {/* Athlete Focus Card */}
          <Box sx={{
            ...getGlowStripe(isDark),
            p: 2.5,
            border: `1px solid ${getLimeAlpha(isDark, 0.1)}`,
            borderRadius: 3,
            bgcolor: isDark ? getLimeAlpha(isDark, 0.02) : getLimeAlpha(isDark, 0.03),
            transition: 'border-color 0.3s, box-shadow 0.3s',
            '&:hover': { borderColor: getLimeAlpha(isDark, 0.25), boxShadow: `0 0 24px ${getLimeAlpha(isDark, 0.06)}` },
          }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <SectionLabel sx={{ mb: 0 }}>{t('coach.clients.athlete_focus')}</SectionLabel>
              <IconButton size="small" sx={iconBtnSx}><MoreIcon sx={{ fontSize: 16 }} /></IconButton>
            </Box>

            {isLoadingClients ? (
              <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                <Skeleton variant="circular" width={52} height={52} sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
                <Box sx={{ flex: 1 }}>
                  <Skeleton variant="text" width="60%" sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
                  <Skeleton variant="text" width="40%" sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
                </Box>
              </Box>
            ) : (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <Avatar sx={{ width: 52, height: 52, bgcolor: getLimeAlpha(isDark, 0.12), color: getAccentColor(isDark), fontSize: '1rem', fontWeight: 900, fontFamily: FONT, border: `1.5px solid ${getLimeAlpha(isDark, 0.25)}`, boxShadow: `0 0 12px ${getLimeAlpha(isDark, 0.15)}` }}>
                  {focusedAthlete?.fullName?.charAt(0).toUpperCase() || focusedAthlete?.name?.split(' ').map(n => n[0]).join('') || 'JD'}
                </Avatar>
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: 0.5, lineHeight: 1.2 }}>
                    {focusedAthlete?.fullName || focusedAthlete?.name || 'Jordan Davies'}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'primary.main', fontSize: '0.6rem', fontWeight: 700, letterSpacing: 1, fontFamily: FONT, textTransform: 'uppercase' }}>
                    Elite Performance • Phase 3
                  </Typography>
                </Box>
              </Box>
            )}

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5, mb: 3 }}>
              {[{ label: 'AVG RPE', value: '8.4' }, { label: 'SESSIONS', value: '12/15' }].map((item, i) => (
                <Box key={i} sx={{ p: 1.5, bgcolor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', display: 'block', mb: 0.5, fontSize: '0.6rem', letterSpacing: 1.5, fontFamily: FONT }}>
                    {item.label}
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 900, fontFamily: FONT, lineHeight: 1 }}>{item.value}</Typography>
                </Box>
              ))}
            </Box>

            <SectionLabel>Completion Rate</SectionLabel>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
              <LinearProgress
                variant="determinate"
                value={82}
                sx={{ flex: 1, height: 4, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.05)', '& .MuiLinearProgress-bar': { bgcolor: getAccentColor(isDark), borderRadius: 2, boxShadow: `0 0 8px ${getLimeAlpha(isDark, 0.5)}` } }}
              />
              <Typography variant="caption" sx={{ fontWeight: 900, fontFamily: FONT, color: getAccentColor(isDark), fontSize: '0.75rem' }}>82%</Typography>
            </Box>

            <Button
              fullWidth
              endIcon={isRTL ? <ChevronLeft sx={{ fontSize: 14 }} /> : <ChevronRight sx={{ fontSize: 14 }} />}
              sx={{ border: `1px solid ${getLimeAlpha(isDark, 0.2)}`, borderRadius: 1.5, fontWeight: 800, fontFamily: FONT, letterSpacing: 1.5, fontSize: '0.65rem', color: getAccentColor(isDark), py: 1, '&:hover': { bgcolor: getLimeAlpha(isDark, 0.06), borderColor: getLimeAlpha(isDark, 0.4) } }}
            >
              {t('coach.clients.view_profile')}
            </Button>
          </Box>

          {/* Coach Insight Card */}
          <Box sx={{
            ...getGlowStripe(isDark),
            p: 2.5,
            borderRadius: 3,
            bgcolor: isDark ? getLimeAlpha(isDark, 0.03) : '#0f172a',
            border: `1px solid ${getLimeAlpha(isDark, 0.15)}`,
            color: 'white',
            transition: 'border-color 0.3s, box-shadow 0.3s',
            '&:hover': { borderColor: getLimeAlpha(isDark, 0.35), boxShadow: `0 0 24px ${getLimeAlpha(isDark, 0.07)}` },
          }}>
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
              sx={{ mt: 2, color: getAccentColor(isDark), fontWeight: 800, fontSize: '0.65rem', letterSpacing: 1.5, fontFamily: FONT, textTransform: 'uppercase', p: 0, '&:hover': { bgcolor: 'transparent', opacity: 0.8 } }}
            >
              {t('coach.clients.flag_athlete')}
            </Button>
          </Box>

          {/* Recent Logs */}
          <Box sx={{
            ...getGlowStripe(isDark),
            p: 2.5,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 3,
            transition: 'border-color 0.3s',
            '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
          }}>
            <SectionLabel>{t('coach.clients.recent_logs')}</SectionLabel>
            {recentLogs.map((log, i) => (
              <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1, borderBottom: i < recentLogs.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: log.color, boxShadow: `0 0 6px ${log.color}80`, flexShrink: 0 }} />
                <Box sx={{ flex: 1 }}>
                  <Typography variant="caption" sx={{ fontWeight: 800, display: 'block', fontFamily: FONT, letterSpacing: 0.3 }}>{log.name}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.6rem' }}>{log.action}</Typography>
                </Box>
                <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.disabled', fontSize: '0.6rem', fontFamily: FONT }}>{log.time}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Clients;