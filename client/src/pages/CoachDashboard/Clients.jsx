import { useEffect, useState, useCallback } from 'react';
import {
  Box, Typography, Tabs, Tab, useTheme,
  IconButton, Skeleton,
  TextField, InputAdornment, Tooltip,
} from '@mui/material';
import {
  FileDownload as ExportIcon,
  Search as SearchIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import DashboardSection from '../../components/coach-dashboard/DashboardSection';
import ClientTable from '../../components/coach-dashboard/clients/ClientTable';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor, getLimeAlpha } from '../../theme/glowStripe';

import useClientsStore from '../../store/coach/clients/clientsStore';
import { CLIENT_STATUSES, clientStatus } from '../../utils/clientStatus';
import SectionLabel from '../../components/ui/SectionLabel';


const Clients = () => {
  const [tab, setTab] = useState('');
  const theme = useTheme();
  const { t, isRTL } = useLanguage();
  const isDark = theme.palette.mode === 'dark';

  // ── stores ──
  const clients = useClientsStore((state) => state.clients);
  const pagination = useClientsStore((state) => state.pagination);
  const isLoadingClients = useClientsStore((state) => state.isLoadingClients);
  const fetchClients = useClientsStore((state) => state.fetchClients);

  const clientCounts = useClientsStore((state) => state.clientCounts);
  const fetchClientCounts = useClientsStore((state) => state.fetchClientCounts);

  // ── local state ──
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [search, setSearch] = useState(''); // what was last sent to the server
  const [showSearch, setShowSearch] = useState(false);

  useEffect(() => { fetchClientCounts(); }, [fetchClientCounts]);

  // search all clients, a moment after typing stops
  useEffect(() => {
    const timer = setTimeout(() => { setSearch(searchQuery.trim()); setPage(1); }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    fetchClients({ status: tab, search, page, limit: 5 });
  }, [tab, search, page, fetchClients]);

  // ── export CSV ──
  const handleExportCSV = useCallback(() => {
    if (!clients || clients.length === 0) return;

    const headers = ['Name', 'Email', 'Phone', 'Status', 'Package', 'Subscription ends'];
    const rows = clients.map((c) => [
      c.profile?.fullName || c.username || '',
      c.email || '',
      c.profile?.phoneNumber || '',
      clientStatus(c),
      c.subscription?.packageTitle || '',
      c.subscription?.endsAt?.slice(0, 10) || '',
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

  const iconBtnSx = {
    border: '1px solid',
    borderColor: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.1)',
    borderRadius: 1.5, color: 'text.secondary', transition: 'all 0.2s',
    '&:hover': { borderColor: getAccentColor(isDark), color: getAccentColor(isDark), bgcolor: getLimeAlpha(isDark, 0.06) },
  };


  return (
    <Box>
      {/* ── Header ── */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 4 }}>
        <Box>
          <SectionLabel>Coach Dashboard</SectionLabel>
          <Typography variant="h4" sx={{ fontWeight: 900, letterSpacing: isRTL ? 0 : -0.5, lineHeight: 1 }}>
            {t('coach.clients.management')}
          </Typography>
          <Typography variant="body2" color="text.disabled" sx={{ mt: 0.5, letterSpacing: 0.5 }}>
            {pagination?.totalDocs
              ? t('coach.clients.total', { count: pagination.totalDocs })
              : t('coach.clients.subtitle')}
          </Typography>
        </Box>
      </Box>

      {/* ── Client Table ── */}
      <DashboardSection>
            <Box sx={{
              px: 2, py: 1.5,
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              borderBottom: '1px solid', borderColor: 'divider', gap: 2,
            }}>
              <Tabs
                value={tab}
                variant="scrollable"
                allowScrollButtonsMobile
                onChange={(e, v) => { setTab(v); setPage(1); }}
                sx={{
                  '& .MuiTab-root': { fontWeight: 800, fontSize: '0.7rem', letterSpacing: 1.5, minWidth: 90, color: 'text.disabled' },
                  '& .Mui-selected': { color: 'primary.main !important' },
                  '& .MuiTabs-indicator': { height: 2, borderRadius: '2px 2px 0 0', bgcolor: 'primary.main', boxShadow: '0 0 8px rgba(198,241,53,0.6)' },
                }}
              >
                <Tab value="" label={t('coach.clients.all_clients')} />
                {CLIENT_STATUSES.map((status) => (
                  <Tab
                    key={status}
                    value={status}
                    label={`${t(`coach.clients.state_${status}`)}${clientCounts ? ` (${clientCounts[status]})` : ''}`}
                  />
                ))}
              </Tabs>

              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                {/* Search bar — toggleable */}
                {showSearch ? (
                  <TextField
                    autoFocus
                    size="small"
                    placeholder={t('coach.clients.search_placeholder')}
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
                        fontSize: '0.75rem', height: 32,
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
                  clients={clients}
                  page={page}
                  totalPages={pagination?.totalPages || 1}
                  onPageChange={setPage}
                />
              )
            }
          </DashboardSection>
    </Box>
  );
};

export default Clients;