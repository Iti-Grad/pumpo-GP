import { useState, useEffect } from 'react';
import {
  Avatar, Box, Chip, Skeleton, Table, TableBody, TableCell, TableHead,
  TablePagination, TableRow, Typography, useTheme
} from '@mui/material';
import {
  CheckCircleOutlined as CompletedIcon,
  HourglassEmpty as PendingIcon,
  CancelOutlined as FailedIcon,
} from '@mui/icons-material';
import { useLanguage } from '../../context/LanguageContext';
import { getLimeAlpha, getGlowStripe } from '../../theme/glowStripe';
import SectionLabel from '../../components/ui/SectionLabel';
import { fetchCustomerPaymentsService } from '../../services/customerPayments.service';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const STATUS_META = {
  completed: { labelKey: 'coach.payments.status_completed', color: '#22c55e', icon: <CompletedIcon sx={{ fontSize: 12 }} /> },
  pending:   { labelKey: 'coach.payments.status_pending',   color: '#f59e0b', icon: <PendingIcon   sx={{ fontSize: 12 }} /> },
  failed:    { labelKey: 'coach.payments.status_failed',    color: '#ef4444', icon: <FailedIcon    sx={{ fontSize: 12 }} /> },
};

export default function CustomerPayments() {
  const { t, isRTL } = useLanguage();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const accent = theme.palette.primary.main;

  const [payments, setPayments] = useState([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [activeFilter, setActiveFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const fetchPayments = async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await fetchCustomerPaymentsService({
        page: page + 1,
        limit: rowsPerPage,
        status: activeFilter
      });
      const data = res.data?.data || {};
      setPayments(data.docs || []);
      setTotal(data.totalDocs || 0);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load payments history.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [page, rowsPerPage, activeFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleFilterChange = (filter) => {
    setActiveFilter(filter);
    setPage(0);
  };

  const handlePageChange = (event, newPage) => {
    setPage(newPage);
  };

  const handleRowsPerPageChange = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const cellSx = { fontFamily: FONT, fontSize: '0.8rem', fontWeight: 600, borderColor: 'divider', textAlign: isRTL ? 'right' : 'left' };
  const headSx = { ...cellSx, fontWeight: 900, fontSize: '0.65rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.disabled', pb: 1 };

  return (
    <Box dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <SectionLabel>Billing</SectionLabel>
        <Typography variant="h4" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: isRTL ? 0 : -0.5, lineHeight: 1 }}>
          Payment History
        </Typography>
      </Box>

      {/* Filter Chips */}
      <Box sx={{ display: 'flex', gap: 1, mb: 3, flexWrap: 'wrap', flexDirection: isRTL ? 'row-reverse' : 'row' }}>
        {['all', 'completed', 'pending', 'failed'].map((f) => {
          const isActive = activeFilter === f;
          return (
            <Chip
              key={f}
              label={t(`coach.payments.filter_${f}`, { defaultValue: f.toUpperCase() })}
              onClick={() => handleFilterChange(f)}
              sx={{
                fontFamily: FONT,
                fontWeight: 700,
                fontSize: '0.68rem',
                letterSpacing: 1.2,
                px: 1,
                borderRadius: 2,
                bgcolor: isActive ? accent : 'rgba(255,255,255,0.03)',
                color: isActive ? (isDark ? '#0A0A0A' : 'white') : 'text.secondary',
                border: '1px solid',
                borderColor: isActive ? accent : 'divider',
                '&:hover': { bgcolor: isActive ? accent : 'rgba(255,255,255,0.06)' },
              }}
            />
          );
        })}
      </Box>

      {/* Table & Pagination Container */}
      <Box sx={{ ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3, overflow: 'hidden', bgcolor: 'background.paper' }}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)' }}>
              <TableCell sx={headSx}>Coach</TableCell>
              <TableCell sx={headSx}>Amount</TableCell>
              <TableCell sx={headSx}>Method</TableCell>
              <TableCell sx={headSx}>Status</TableCell>
              <TableCell sx={{ ...headSx, textAlign: isRTL ? 'left' : 'right' }}>Date</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {isLoading
              ? [0, 1, 2, 3, 4].map((i) => (
                  <TableRow key={i}>
                    {[0, 1, 2, 3, 4].map((j) => (
                      <TableCell key={j} sx={cellSx}>
                        <Skeleton variant="text" sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              : error
                ? (
                  <TableRow>
                    <TableCell colSpan={5} sx={{ ...cellSx, textAlign: 'center', py: 6, color: 'error.main' }}>
                      {error}
                    </TableCell>
                  </TableRow>
                )
                : payments.length === 0
                  ? (
                    <TableRow>
                      <TableCell colSpan={5} sx={{ ...cellSx, textAlign: 'center', py: 6, color: 'text.disabled' }}>
                        No payments found.
                      </TableCell>
                    </TableRow>
                  )
                  : payments.map((p, i) => {
                      const coachName = p.coachId?.profile?.fullName || p.coachId?.username || p.coachId?.email || '—';
                      const initials   = coachName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
                      const meta       = STATUS_META[p.status] || STATUS_META.pending;

                      return (
                        <TableRow key={p._id || i} sx={{ '&:hover': { bgcolor: getLimeAlpha(isDark, 0.02) }, '&:last-child td': { border: 0 } }}>

                          {/* Coach */}
                          <TableCell sx={cellSx}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                              <Avatar sx={{ width: 28, height: 28, bgcolor: `${accent}18`, color: accent, fontSize: '0.6rem', fontWeight: 800, fontFamily: FONT, border: `1px solid ${accent}25`, flexShrink: 0 }}>
                                {initials}
                              </Avatar>
                              <Typography sx={{ fontWeight: 700, fontSize: '0.78rem', fontFamily: FONT }}>
                                {coachName}
                              </Typography>
                            </Box>
                          </TableCell>

                          {/* Amount */}
                          <TableCell sx={{ ...cellSx, fontWeight: 900, color: '#22c55e' }}>
                            ${Number(p.amount || 0).toFixed(2)}
                          </TableCell>

                          {/* Method */}
                          <TableCell sx={{ ...cellSx, color: 'text.secondary' }}>
                            {p.paymentMethod ? t(`coach.payments.method_${p.paymentMethod}`, { defaultValue: p.paymentMethod }) : '—'}
                          </TableCell>

                          {/* Status */}
                          <TableCell sx={cellSx}>
                            <Chip
                              icon={meta.icon}
                              label={t(meta.labelKey)}
                              size="small"
                              sx={{ height: 20, fontSize: '0.58rem', fontWeight: 800, fontFamily: FONT, letterSpacing: 0.5, bgcolor: `${meta.color}18`, color: meta.color, borderRadius: 1, '& .MuiChip-icon': { color: 'inherit' } }}
                            />
                          </TableCell>

                          {/* Date */}
                          <TableCell sx={{ ...cellSx, textAlign: isRTL ? 'left' : 'right', color: 'text.disabled' }}>
                            {p.createdAt
                              ? new Date(p.createdAt).toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' })
                              : '—'}
                          </TableCell>
                        </TableRow>
                      );
                    })
            }
          </TableBody>
        </Table>
      </Box>

      <TablePagination
        component="div"
        count={total}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={handlePageChange}
        onRowsPerPageChange={handleRowsPerPageChange}
        rowsPerPageOptions={[5, 10, 20, 50]}
        sx={{
          fontFamily: FONT, color: 'text.secondary', fontSize: '0.72rem',
          '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': { fontFamily: FONT, fontSize: '0.72rem' },
          '& .MuiSelect-select': { fontFamily: FONT },
        }}
      />
    </Box>
  );
}
