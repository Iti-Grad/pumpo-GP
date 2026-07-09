import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Box, Skeleton, TablePagination, Typography } from '@mui/material';
import { useTheme } from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor, getLimeAlpha } from '../../theme/glowStripe';
import useLogsStore from '../../store/coach/logs/logsStore';
import useClientsStore from '../../store/coach/clients/clientsStore';
import ClientPanel  from '../../components/coach-dashboard/logs/ClientPanel';
import LogsHeader   from '../../components/coach-dashboard/logs/LogsHeader';
import WorkoutCard  from '../../components/coach-dashboard/logs/WorkoutCard';
import NutritionCard from '../../components/coach-dashboard/logs/NutritionCard';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

export default function Logs() {
  const theme = useTheme();
  const { t, isRTL } = useLanguage();
  const { state: navState } = useLocation();
  const isDark = theme.palette.mode === 'dark';
  const accent = getAccentColor(isDark);

  const [tab, setTab]             = useState(navState?.tab || 'workout');
  const [selectedClient, setSelected] = useState(null);
  const [search, setSearch]       = useState('');
  const [statusFilter, setStatus] = useState('all');
  const [page, setPage]           = useState(0);
  const [rowsPerPage, setRows]    = useState(10);

  const { logs, total, isLoading, fetchLogs, updateLogStatus } = useLogsStore();
  const clients          = useClientsStore((s) => s.clients);
  const isLoadingClients = useClientsStore((s) => s.isLoadingClients);
  const fetchClients     = useClientsStore((s) => s.fetchClients);

  useEffect(() => {
    if (clients.length === 0) fetchClients({ page: 1, limit: 100 });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (clients.length === 0) return;
    if (navState?.clientId) {
      const match = clients.find((c) => c._id === navState.clientId);
      setSelected(match || clients[0]);
    } else if (!selectedClient) {
      setSelected(clients[0]);
    }
  }, [clients]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!selectedClient) return;
    fetchLogs({
      type:     tab,
      clientId: selectedClient._id,
      status:   statusFilter !== 'all' ? statusFilter : undefined,
      page:     page + 1,
      limit:    rowsPerPage,
    });
  }, [tab, selectedClient, statusFilter, page, rowsPerPage]); // eslint-disable-line react-hooks/exhaustive-deps

  const resetPage = () => setPage(0);

  const handleClientSelect = (c) => { setSelected(c); resetPage(); };
  const handleTabChange    = (v) => { setTab(v);      resetPage(); };
  const handleStatusChange = (s) => { setStatus(s);   resetPage(); };
  const handleMarkReviewed = (id, status) => updateLogStatus(tab, id, status);

  return (
    <Box dir={isRTL ? 'rtl' : 'ltr'} sx={{ display: 'flex', gap: 0, alignItems: 'flex-start' }}>

      {/* Left: Client selector */}
      <ClientPanel
        clients={clients}
        isLoading={isLoadingClients}
        selectedClient={selectedClient}
        onSelect={handleClientSelect}
        search={search}
        onSearch={setSearch}
        isDark={isDark}
        accent={accent}
        isRTL={isRTL}
        t={t}
      />

      {/* Right: Log feed */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>

        <LogsHeader
          selectedClient={selectedClient}
          total={total}
          tab={tab}
          onTabChange={handleTabChange}
          statusFilter={statusFilter}
          onStatusChange={handleStatusChange}
          accent={accent}
          isRTL={isRTL}
          t={t}
        />

        {/* Cards */}
        <Box sx={{ px: 3, py: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {!selectedClient
            ? (
              <Box sx={{ py: 8, textAlign: 'center' }}>
                <Typography sx={{ color: 'text.disabled', fontFamily: FONT, letterSpacing: 1, fontSize: '0.8rem' }}>
                  {t('coach.logs.select_client')}
                </Typography>
              </Box>
            )
            : isLoading
              ? [0, 1, 2].map((i) => (
                  <Skeleton key={i} variant="rounded" height={140} sx={{ borderRadius: 2.5, bgcolor: getLimeAlpha(isDark, 0.05) }} />
                ))
              : logs.length === 0
                ? (
                  <Box sx={{ py: 8, textAlign: 'center' }}>
                    <Typography sx={{ color: 'text.disabled', fontFamily: FONT, letterSpacing: 1, fontSize: '0.8rem' }}>
                      {t('coach.logs.empty')}
                    </Typography>
                  </Box>
                )
                : logs.map((log) =>
                    tab === 'workout'
                      ? <WorkoutCard   key={log._id} log={log} accent={accent} isDark={isDark} isRTL={isRTL} t={t} onMarkReviewed={handleMarkReviewed} />
                      : <NutritionCard key={log._id} log={log} isDark={isDark} isRTL={isRTL} t={t} onMarkReviewed={handleMarkReviewed} />
                  )
          }
        </Box>

        {/* Pagination */}
        {total > rowsPerPage && (
          <Box sx={{ borderTop: '1px solid', borderColor: 'divider', mt: 1 }}>
            <TablePagination
              component="div"
              count={total}
              page={page}
              rowsPerPage={rowsPerPage}
              onPageChange={(_, p) => setPage(p)}
              onRowsPerPageChange={(e) => { setRows(parseInt(e.target.value, 10)); resetPage(); }}
              rowsPerPageOptions={[10, 20, 50]}
              sx={{
                fontFamily: FONT, color: 'text.secondary',
                '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': { fontFamily: FONT, fontSize: '0.72rem' },
              }}
            />
          </Box>
        )}
      </Box>
    </Box>
  );
}
