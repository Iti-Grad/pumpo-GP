import React, { useEffect, useState, useCallback } from 'react';
import {
  Box, Typography, Button, Tabs, Tab, useTheme,
  Avatar, IconButton, Skeleton,
  Menu, MenuItem, TextField, InputAdornment, Tooltip,
} from '@mui/material';
import {
  Add as AddIcon,
  FilterList as FilterIcon,
  FileDownload as ExportIcon,
  MoreVert as MoreIcon,
  Bolt,
  ChevronRight,
  ChevronLeft,
  Search as SearchIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import DashboardSection from '../../components/coach-dashboard/DashboardSection';
import ClientTable from '../../components/coach-dashboard/clients/ClientTable';
import AddClientModal from '../../components/coach-dashboard/clients/AddClientModal';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor, getGlowStripe, getLimeAlpha } from '../../theme/glowStripe';
import useClientsStore from '../../store/coach/clients/clientsStore';
import {
  useRecentActivity,
  useIsLoadingActivity,
  useFetchRecentActivity,
} from '../../store/coach/overview/overviewSelectors';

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

const Clients = () => {
  const navigate = useNavigate();
  const [tab, setTab] = React.useState(0);
  const theme = useTheme();
  const { t, isRTL } = useLanguage();
  const isDark = theme.palette.mode === 'dark';

  // ── stores ──
  const recentActivity = useRecentActivity();
  const isLoadingActivity = useIsLoadingActivity();
  const fetchRecentActivity = useFetchRecentActivity();

  const clients = useClientsStore((state) => state.clients);
  const pagination = useClientsStore((state) => state.pagination);
  const selectedClient = useClientsStore((state) => state.selectedClient);
  const isLoadingClients = useClientsStore((state) => state.isLoadingClients);
  const fetchClients = useClientsStore((state) => state.fetchClients);
  const unlinkClient = useClientsStore((state) => state.unlinkClient);
  const updateClientProfile = useClientsStore((state) => state.updateClientProfile);

  // ── local state ──
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [filterAnchor, setFilterAnchor] = useState(null);
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [addClientOpen, setAddClientOpen] = useState(false);

  // fetch on mount / tab / page change
  useEffect(() => {
    const statusMap = ['', 'ACTIVE', 'INACTIVE'];
    fetchClients({ status: statusMap[tab], page, limit: 5 });
  }, [tab, page]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchRecentActivity();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── export CSV ──
  const handleExportCSV = useCallback(() => {
    if (!clients || clients.length === 0) return;

    const headers = ['Name', 'Email', 'Status', 'Plan', 'Last Check-in'];
    const rows = clients.map((c) => [
      c.profile?.fullName || c.username || '',
      c.email || '',
      c.isRestricted ? 'INACTIVE' : 'ACTIVE',
      '',
      c.lastLogDate || '',
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pumpo-clients-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }, [clients]);

  // ── filter clients locally by search + dropdown filter ──
  // API shape: { _id, username, email, isRestricted, profile: { fullName } }
  const filteredClients = clients.filter((c) => {
    const name = (c.profile?.fullName || c.username || '').toLowerCase();
    const email = (c.email || '').toLowerCase();
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch = !q || name.includes(q) || email.includes(q);
    const matchesFilter =
      activeFilter === 'ALL' ||
      (activeFilter === 'ACTIVE' && !c.isRestricted) ||
      (activeFilter === 'INACTIVE' && c.isRestricted);
    return matchesSearch && matchesFilter;
  });

  const STATUS_MAP = ['', 'ACTIVE', 'INACTIVE'];

  // ── delete client ──
  const handleDeleteClient = useCallback(async (clientId) => {
    try {
      await unlinkClient(clientId);
      fetchClients({ status: STATUS_MAP[tab], page, limit: 5 });
    } catch (err) {
      console.error('Failed to unlink client:', err.message);
    }
  }, [unlinkClient, fetchClients, tab, page]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── update client field ──
  const handleUpdateClient = useCallback(async (clientId, updates) => {
    try {
      await updateClientProfile(clientId, updates);
    } catch (err) {
      console.error('Failed to update client:', err.message);
    }
  }, [updateClientProfile]);

  const iconBtnSx = {
    border: '1px solid',
    borderColor: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.1)',
    borderRadius: 1.5, color: 'text.secondary', transition: 'all 0.2s',
    '&:hover': { borderColor: getAccentColor(isDark), color: getAccentColor(isDark), bgcolor: getLimeAlpha(isDark, 0.06) },
  };

  const focusedAthlete = selectedClient || clients?.[0];

  const LOG_COLORS = [getAccentColor(isDark), '#3b82f6', '#f59e0b'];
  const recentLogs = (recentActivity || []).slice(0, 5).map((a, i) => ({
    name: a.clientName || a.name || a.title || '—',
    action: a.activityType || a.action || a.description || 'Activity',
    time: a.createdAt
      ? new Date(a.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      : '—',
    color: LOG_COLORS[i % LOG_COLORS.length],
  }));

  return (
    <Box>
      <AddClientModal open={addClientOpen} onClose={() => setAddClientOpen(false)} />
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
          onClick={() => setAddClientOpen(true)}
          sx={{
            bgcolor: 'primary.main', color: isDark ? '#0A0A0A' : 'white',
            fontWeight: 900, fontFamily: FONT, letterSpacing: 1.5, fontSize: '0.72rem',
            borderRadius: 1.5, px: 3, py: 1.2,
            boxShadow: '0 8px 20px rgba(198,241,53,0.25)',
            '&:hover': { bgcolor: 'primary.main', boxShadow: '0 8px 28px rgba(198,241,53,0.4)' },
          }}
        >
          {t('coach.clients.add_client')}
        </Button>
      </Box>

      {/* ── Main Grid ── */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.5fr 0.8fr' }, gap: 4 }}>

        {/* ── Left: Client Table ── */}
        <Box>
          <DashboardSection>
            <Box sx={{
              px: 2, py: 1.5,
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              borderBottom: '1px solid', borderColor: 'divider', gap: 2,
            }}>
              <Tabs
                value={tab}
                onChange={(e, v) => { setTab(v); setPage(1); setSearchQuery(''); setActiveFilter('ALL'); }}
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

              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                {/* Search bar — toggleable */}
                {showSearch ? (
                  <TextField
                    autoFocus
                    size="small"
                    placeholder="Search clients..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon sx={{ fontSize: 15, color: 'text.disabled' }} />
                        </InputAdornment>
                      ),
                      endAdornment: searchQuery ? (
                        <InputAdornment position="end">
                          <IconButton size="small" onClick={() => setSearchQuery('')} sx={{ p: 0.2 }}>
                            <CloseIcon sx={{ fontSize: 13 }} />
                          </IconButton>
                        </InputAdornment>
                      ) : null,
                    }}
                    sx={{
                      width: 180,
                      '& .MuiOutlinedInput-root': {
                        fontFamily: FONT, fontSize: '0.75rem', height: 32,
                        '& fieldset': { borderColor: getAccentColor(isDark) },
                        '&.Mui-focused fieldset': { borderColor: getAccentColor(isDark) },
                      },
                    }}
                    onBlur={() => { if (!searchQuery) setShowSearch(false); }}
                  />
                ) : (
                  <Tooltip title="Search clients">
                    <IconButton size="small" sx={iconBtnSx} onClick={() => setShowSearch(true)}>
                      <SearchIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}

                {/* Filter menu */}
                <Tooltip title="Filter">
                  <IconButton size="small" sx={iconBtnSx} onClick={(e) => setFilterAnchor(e.currentTarget)}>
                    <FilterIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Menu
                  anchorEl={filterAnchor}
                  open={Boolean(filterAnchor)}
                  onClose={() => setFilterAnchor(null)}
                  PaperProps={{
                    sx: {
                      bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider',
                      borderRadius: 2, boxShadow: '0 8px 32px rgba(0,0,0,0.3)', minWidth: 160,
                    },
                  }}
                >
                  {['ALL', 'ACTIVE', 'INACTIVE'].map((f) => (
                    <MenuItem
                      key={f}
                      selected={activeFilter === f}
                      onClick={() => { setActiveFilter(f); setFilterAnchor(null); }}
                      sx={{
                        fontFamily: FONT, fontWeight: 800, fontSize: '0.72rem', letterSpacing: 1,
                        color: activeFilter === f ? getAccentColor(isDark) : 'text.secondary',
                        '&.Mui-selected': { bgcolor: getLimeAlpha(isDark, 0.06) },
                      }}
                    >
                      {f}
                    </MenuItem>
                  ))}
                </Menu>

                {/* Export CSV */}
                <Tooltip title="Export CSV">
                  <IconButton size="small" sx={iconBtnSx} onClick={handleExportCSV}>
                    <ExportIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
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
              : (
                <ClientTable
                  clients={filteredClients}
                  page={page}
                  totalPages={pagination?.totalPages || 1}
                  onPageChange={setPage}
                  useBackendPagination={!searchQuery}
                  onDeleteClient={handleDeleteClient}
                  onUpdateClient={handleUpdateClient}
                />
              )
            }
          </DashboardSection>
        </Box>

        {/* ── Right: Insights ── */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

          {/* Athlete Focus Card */}
          <Box sx={{
            ...getGlowStripe(isDark),
            p: 2.5, border: `1px solid ${getLimeAlpha(isDark, 0.1)}`, borderRadius: 3,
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
                <Avatar sx={{
                  width: 52, height: 52, bgcolor: getLimeAlpha(isDark, 0.12), color: getAccentColor(isDark),
                  fontSize: '1rem', fontWeight: 900, fontFamily: FONT,
                  border: `1.5px solid ${getLimeAlpha(isDark, 0.25)}`,
                  boxShadow: `0 0 12px ${getLimeAlpha(isDark, 0.15)}`,
                }}>
                  {(focusedAthlete?.profile?.fullName || focusedAthlete?.username || '?').charAt(0).toUpperCase()}
                </Avatar>
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: 0.5, lineHeight: 1.2 }}>
                    {focusedAthlete?.profile?.fullName || focusedAthlete?.username || '—'}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'primary.main', fontSize: '0.6rem', fontWeight: 700, letterSpacing: 1, fontFamily: FONT, textTransform: 'uppercase' }}>
                    {focusedAthlete?.isRestricted ? 'INACTIVE' : 'ACTIVE'}
                  </Typography>
                </Box>
              </Box>
            )}

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5, mb: 3 }}>
              {[
                { label: 'STATUS', value: focusedAthlete ? (focusedAthlete.isRestricted ? 'INACTIVE' : 'ACTIVE') : '—' },
                { label: 'EMAIL', value: focusedAthlete?.email || '—' },
              ].map((item, i) => (
                <Box key={i} sx={{ p: 1.5, bgcolor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', display: 'block', mb: 0.5, fontSize: '0.6rem', letterSpacing: 1.5, fontFamily: FONT }}>
                    {item.label}
                  </Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 900, fontFamily: FONT, lineHeight: 1, fontSize: '0.78rem' }}>{item.value}</Typography>
                </Box>
              ))}
            </Box>

            <Button
              fullWidth
              endIcon={isRTL ? <ChevronLeft sx={{ fontSize: 14 }} /> : <ChevronRight sx={{ fontSize: 14 }} />}
              onClick={() => focusedAthlete?._id && navigate(`/coach/dashboard/clients/${focusedAthlete._id}`)}
              sx={{
                border: `1px solid ${getLimeAlpha(isDark, 0.2)}`, borderRadius: 1.5,
                fontWeight: 800, fontFamily: FONT, letterSpacing: 1.5, fontSize: '0.65rem',
                color: getAccentColor(isDark), py: 1,
                '&:hover': { bgcolor: getLimeAlpha(isDark, 0.06), borderColor: getLimeAlpha(isDark, 0.4) },
              }}
            >
              {t('coach.clients.view_profile')}
            </Button>
          </Box>

          {/* Coach Insight Card */}
          <Box sx={{
            ...getGlowStripe(isDark),
            p: 2.5, borderRadius: 3,
            bgcolor: isDark ? getLimeAlpha(isDark, 0.03) : '#0f172a',
            border: `1px solid ${getLimeAlpha(isDark, 0.15)}`, color: 'white',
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
              {recentActivity?.length > 0
                ? `${recentActivity[0]?.clientName || 'A client'} recently submitted activity. Review their latest check-in to stay on track.`
                : 'Check your clients\' recent activity and follow up with those who have missed check-ins.'}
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
            p: 2.5, border: '1px solid', borderColor: 'divider', borderRadius: 3,
            transition: 'border-color 0.3s',
            '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
          }}>
            <SectionLabel>{t('coach.clients.recent_logs')}</SectionLabel>
            {isLoadingActivity
              ? [0, 1, 2].map((i) => (
                  <Box key={i} sx={{ display: 'flex', gap: 1.5, py: 1 }}>
                    <Skeleton variant="circular" width={8} height={8} sx={{ mt: 0.5, bgcolor: getLimeAlpha(isDark, 0.05) }} />
                    <Box sx={{ flex: 1 }}>
                      <Skeleton variant="text" width="55%" sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
                      <Skeleton variant="text" width="35%" sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
                    </Box>
                  </Box>
                ))
              : recentLogs.length > 0
                ? recentLogs.map((log, i) => (
                    <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1, borderBottom: i < recentLogs.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                      <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: log.color, boxShadow: `0 0 6px ${log.color}80`, flexShrink: 0 }} />
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 800, display: 'block', fontFamily: FONT, letterSpacing: 0.3 }}>{log.name}</Typography>
                        <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.6rem' }}>{log.action}</Typography>
                      </Box>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.disabled', fontSize: '0.6rem', fontFamily: FONT }}>{log.time}</Typography>
                    </Box>
                  ))
                : (
                  <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, letterSpacing: 1 }}>
                    No recent activity
                  </Typography>
                )
            }
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Clients;