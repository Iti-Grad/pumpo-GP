import React, { useEffect, useState, useCallback } from 'react';
import {
  Box, Typography, Button, Tabs, Tab, useTheme,
  IconButton, Skeleton,
  Menu, MenuItem, TextField, InputAdornment, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import {
  PersonAdd as PersonAddIcon,
  FilterList as FilterIcon,
  FileDownload as ExportIcon,
  Search as SearchIcon,
  Close as CloseIcon,
  Send as SendIcon,
} from '@mui/icons-material';
import DashboardSection from '../../components/coach-dashboard/DashboardSection';
import ClientTable from '../../components/coach-dashboard/clients/ClientTable';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor, getLimeAlpha, FONT } from '../../theme/glowStripe';
import useClientsStore from '../../store/coach/clients/clientsStore';
import SectionLabel from '../../components/ui/SectionLabel';


const Clients = () => {
  const [tab, setTab] = React.useState(0);
  const theme = useTheme();
  const { t, isRTL } = useLanguage();
  const isDark = theme.palette.mode === 'dark';

  // ── stores ──
  const clients = useClientsStore((state) => state.clients);
  const pagination = useClientsStore((state) => state.pagination);
  const isLoadingClients = useClientsStore((state) => state.isLoadingClients);
  const fetchClients = useClientsStore((state) => state.fetchClients);
  const unlinkClient = useClientsStore((state) => state.unlinkClient);

  // ── local state ──
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [filterAnchor, setFilterAnchor] = useState(null);
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');

  // fetch on mount / tab / page change
  useEffect(() => {
    const statusMap = ['', 'ACTIVE', 'INACTIVE'];
    fetchClients({ status: statusMap[tab], page, limit: 5 });
  }, [tab, page]); // eslint-disable-line react-hooks/exhaustive-deps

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

  const iconBtnSx = {
    border: '1px solid',
    borderColor: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.1)',
    borderRadius: 1.5, color: 'text.secondary', transition: 'all 0.2s',
    '&:hover': { borderColor: getAccentColor(isDark), color: getAccentColor(isDark), bgcolor: getLimeAlpha(isDark, 0.06) },
  };


  return (
    <Box>
      {/* ── Invite Dialog ── */}
      <Dialog
        open={inviteOpen}
        onClose={() => { setInviteOpen(false); setInviteEmail(''); }}
        PaperProps={{
          sx: {
            bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider',
            borderRadius: 3, boxShadow: '0 24px 64px rgba(0,0,0,0.4)', minWidth: 380,
          },
        }}
      >
        <DialogTitle sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1rem', letterSpacing: 0.5, pb: 0.5 }}>
          Invite to Pumpo
        </DialogTitle>
        <DialogContent sx={{ pt: '12px !important' }}>
          <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7, mb: 2.5 }}>
            Enter the email address of the person you'd like to invite. They'll receive a link to join as your client.
          </Typography>
          <TextField
            fullWidth
            autoFocus
            size="small"
            placeholder="athlete@email.com"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && inviteEmail.trim() && setInviteOpen(false)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <PersonAddIcon sx={{ fontSize: 15, color: 'text.disabled' }} />
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                fontFamily: FONT, fontSize: '0.82rem',
                '& fieldset': { borderColor: 'divider' },
                '&.Mui-focused fieldset': { borderColor: getAccentColor(isDark) },
              },
            }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button
            onClick={() => { setInviteOpen(false); setInviteEmail(''); }}
            sx={{
              fontFamily: FONT, fontWeight: 800, fontSize: '0.72rem', letterSpacing: 1.5,
              color: 'text.secondary', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 1.5,
              '&:hover': { borderColor: 'divider', bgcolor: getLimeAlpha(isDark, 0.04) },
            }}
          >
            Cancel
          </Button>
          <Button
            disabled={!inviteEmail.trim()}
            endIcon={<SendIcon sx={{ fontSize: 13 }} />}
            variant="contained"
            onClick={() => { setInviteOpen(false); setInviteEmail(''); }}
            sx={{
              fontFamily: FONT, fontWeight: 900, fontSize: '0.72rem', letterSpacing: 1.5,
              bgcolor: 'primary.main', color: isDark ? '#0A0A0A' : 'white', borderRadius: 1.5,
              boxShadow: '0 4px 14px rgba(198,241,53,0.25)',
              '&:hover': { boxShadow: '0 4px 20px rgba(198,241,53,0.4)' },
            }}
          >
            Send Invite
          </Button>
        </DialogActions>
      </Dialog>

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
          startIcon={<PersonAddIcon />}
          onClick={() => setInviteOpen(true)}
          sx={{
            bgcolor: 'primary.main', color: isDark ? '#0A0A0A' : 'white',
            fontWeight: 900, fontFamily: FONT, letterSpacing: 1.5, fontSize: '0.72rem',
            borderRadius: 1.5, px: 3, py: 1.2,
            boxShadow: '0 8px 20px rgba(198,241,53,0.25)',
            '&:hover': { bgcolor: 'primary.main', boxShadow: '0 8px 28px rgba(198,241,53,0.4)' },
          }}
        >
          Invite Client
        </Button>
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
                onChange={(e, v) => { setTab(v); setPage(1); setSearchQuery(''); setActiveFilter('ALL'); }}
                sx={{
                  '& .MuiTab-root': { fontWeight: 800, fontSize: '0.7rem', fontFamily: FONT, letterSpacing: 1.5, minWidth: 90, color: 'text.disabled' },
                  '& .Mui-selected': { color: 'primary.main !important' },
                  '& .MuiTabs-indicator': { height: 2, borderRadius: '2px 2px 0 0', bgcolor: 'primary.main', boxShadow: '0 0 8px rgba(198,241,53,0.6)' },
                }}
              >
                <Tab label={t('coach.clients.all_clients')} />
                <Tab label={t('coach.clients.active')} />
                <Tab label={t('coach.clients.status_inactive')} />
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
                />
              )
            }
          </DashboardSection>
    </Box>
  );
};

export default Clients;