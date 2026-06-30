import { useEffect, useState } from 'react';
import {
  Box, Typography, Chip, Skeleton, Avatar, useTheme,
  Table, TableBody, TableCell, TableHead, TableRow, TablePagination,
} from '@mui/material';
import {
  AttachMoney as MoneyIcon,
  CheckCircleOutlined as CompletedIcon,
  HourglassEmpty as PendingIcon,
  CancelOutlined as FailedIcon,
} from '@mui/icons-material';
import { useLanguage } from '../../context/LanguageContext';
import { getAccentColor, getLimeAlpha, getGlowStripe } from '../../theme/glowStripe';
import usePaymentsStore from '../../store/coach/payments/paymentsStore';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const STATUS_META = {
  completed: { labelKey: 'coach.payments.status_completed', color: '#22c55e', icon: <CompletedIcon sx={{ fontSize: 12 }} /> },
  pending:   { labelKey: 'coach.payments.status_pending',   color: '#f59e0b', icon: <PendingIcon   sx={{ fontSize: 12 }} /> },
  failed:    { labelKey: 'coach.payments.status_failed',    color: '#ef4444', icon: <FailedIcon    sx={{ fontSize: 12 }} /> },
};

const FILTERS = ['all', 'completed', 'pending', 'failed'];

const SectionLabel = ({ children, sx = {} }) => (
  <Typography
    variant="caption"
    sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 2.5, fontSize: '0.62rem', fontFamily: FONT, textTransform: 'uppercase', display: 'block', mb: 1.5, ...sx }}
  >
    {children}
  </Typography>
);

const SummaryCard = ({ icon, label, value, color, isDark, isRTL }) => (
  <Box
    sx={{
      ...getGlowStripe(isDark),
      p: 2.5, borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper',
      display: 'flex', alignItems: 'center', gap: 2,
      transition: 'border-color 0.25s', '&:hover': { borderColor: `${color}40` },
    }}
  >
    <Box sx={{ width: 42, height: 42, borderRadius: 2, bgcolor: `${color}18`, border: `1px solid ${color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', color, flexShrink: 0 }}>
      {icon}
    </Box>
    <Box>
      <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 1.5, fontSize: '0.58rem', fontFamily: FONT, textTransform: 'uppercase', display: 'block' }}>
        {label}
      </Typography>
      <Typography variant="h4" sx={{ fontWeight: 900, fontFamily: FONT, lineHeight: 1, letterSpacing: -1 }}>
        {value}
      </Typography>
    </Box>
  </Box>
);

export default function Payments() {
  const theme = useTheme();
  const { t, isRTL } = useLanguage();
  const isDark = theme.palette.mode === 'dark';
  const accent = getAccentColor(isDark);

  const [activeFilter, setActiveFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const { payments, totalRevenue, total, isLoading, fetchPayments } = usePaymentsStore();

  useEffect(() => {
    fetchPayments({ page: page + 1, limit: rowsPerPage, status: activeFilter });
  }, [page, rowsPerPage, activeFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleFilterChange = (f) => {
    setActiveFilter(f);
    setPage(0);
  };

  const handlePageChange = (_, newPage) => setPage(newPage);

  const handleRowsPerPageChange = (e) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

  const completed = payments.filter((p) => p.status === 'completed').length;
  const pending   = payments.filter((p) => p.status === 'pending').length;

  const summaryCards = [
    { icon: <MoneyIcon sx={{ fontSize: 20 }} />,     label: t('coach.payments.total_revenue'),    value: `$${totalRevenue.toFixed(2)}`, color: accent },
    { icon: <CompletedIcon sx={{ fontSize: 20 }} />, label: t('coach.payments.status_completed'), value: completed,                     color: '#22c55e' },
    { icon: <PendingIcon sx={{ fontSize: 20 }} />,   label: t('coach.payments.status_pending'),   value: pending,                       color: '#f59e0b' },
    { icon: <MoneyIcon sx={{ fontSize: 20 }} />,     label: t('coach.payments.total_payments'),   value: total,                         color: '#3b82f6' },
  ];

  const cellSx = { fontFamily: FONT, fontSize: '0.8rem', fontWeight: 600, borderColor: 'divider', textAlign: isRTL ? 'right' : 'left' };
  const headSx = { ...cellSx, fontWeight: 900, fontSize: '0.6rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.disabled', pb: 1 };

  return (
    <Box>
      {/* ── Header ── */}
      <Box sx={{ mb: 4}}>
        <SectionLabel>{t('coach.dashboard')}</SectionLabel>
        <Typography variant="h4" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: isRTL ? 0 : -0.5, lineHeight: 1 }}>
          {t('sidebar.payments')}
        </Typography>
      </Box>

      {/* ── Summary Cards ── */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 2.5, mb: 4 }}>
        {isLoading
          ? [0, 1, 2, 3].map((i) => <Skeleton key={i} variant="rounded" height={88} sx={{ borderRadius: 3, bgcolor: getLimeAlpha(isDark, 0.05) }} />)
          : summaryCards.map((c) => <SummaryCard key={c.label} {...c} isDark={isDark} isRTL={isRTL} />)
        }
      </Box>

      {/* ── Filter Chips ── */}
      <Box sx={{ display: 'flex', gap: 1, mb: 3, flexWrap: 'wrap', justifyContent: 'flex-start' }}>
        {FILTERS.map((f) => {
          const meta = STATUS_META[f];
          const isActive = activeFilter === f;
          return (
            <Chip
              key={f}
              label={f === 'all' ? t('coach.payments.filter_all') : t(meta.labelKey)}
              icon={f !== 'all' ? meta.icon : undefined}
              onClick={() => handleFilterChange(f)}
              size="small"
              sx={{
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: '0.65rem',
                letterSpacing: 1,
                textTransform: 'uppercase',
                height: 26,
                borderRadius: 1.5,
                bgcolor: isActive ? (meta ? `${meta.color}20` : `${accent}20`) : 'transparent',
                color: isActive ? (meta ? meta.color : accent) : 'text.disabled',
                border: '1px solid',
                borderColor: isActive ? (meta ? `${meta.color}50` : `${accent}50`) : 'divider',
                cursor: 'pointer',
                transition: 'all 0.15s',
                '& .MuiChip-icon': { color: 'inherit' },
                '&:hover': { borderColor: meta ? meta.color : accent, color: meta ? meta.color : accent },
              }}
            />
          );
        })}
      </Box>

      {/* ── Payments Table ── */}
      <Box sx={{ ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3, overflow: 'hidden', bgcolor: 'background.paper' }}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)' }}>
              <TableCell sx={headSx}>{t('coach.payments.col_client')}</TableCell>
              <TableCell sx={headSx}>{t('coach.payments.col_amount')}</TableCell>
              <TableCell sx={headSx}>{t('coach.payments.col_method')}</TableCell>
              <TableCell sx={headSx}>{t('coach.payments.col_status')}</TableCell>
              <TableCell sx={{ ...headSx, textAlign: isRTL ? 'left' : 'right' }}>{t('coach.payments.col_date')}</TableCell>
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
              : payments.length === 0
                ? (
                  <TableRow>
                    <TableCell colSpan={5} sx={{ ...cellSx, textAlign: 'center', py: 6, color: 'text.disabled' }}>
                      {t('coach.payments.empty')}
                    </TableCell>
                  </TableRow>
                )
                : payments.map((p, i) => {
                    const clientName = p.userId?.profile?.fullName || p.userId?.username || p.userId?.email || '—';
                    const initials = clientName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
                    const meta = STATUS_META[p.status] || STATUS_META.pending;

                    return (
                      <TableRow
                        key={p._id || i}
                        sx={{ '&:hover': { bgcolor: getLimeAlpha(isDark, 0.02) }, '&:last-child td': { border: 0 } }}
                      >
                        {/* Client */}
                        <TableCell sx={cellSx}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                            <Avatar
                              sx={{ width: 28, height: 28, bgcolor: `${accent}18`, color: accent, fontSize: '0.6rem', fontWeight: 800, fontFamily: FONT, border: `1px solid ${accent}25`, flexShrink: 0 }}
                            >
                              {initials}
                            </Avatar>
                            <Typography sx={{ fontWeight: 700, fontSize: '0.78rem', fontFamily: FONT }}>
                              {clientName}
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
                            sx={{
                              height: 20,
                              fontSize: '0.58rem',
                              fontWeight: 800,
                              fontFamily: FONT,
                              letterSpacing: 0.5,
                              bgcolor: `${meta.color}18`,
                              color: meta.color,
                              borderRadius: 1,
                              '& .MuiChip-icon': { color: 'inherit' },
                            }}
                          />
                        </TableCell>

                        {/* Date */}
                        <TableCell sx={{ ...cellSx, textAlign: isRTL ? 'left' : 'right', color: 'text.disabled' }}>
                          {p.createdAt
                            ? new Date(p.createdAt).toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' })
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

      {/* ── Pagination ── */}
      <TablePagination
        component="div"
        count={total}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={handlePageChange}
        onRowsPerPageChange={handleRowsPerPageChange}
        rowsPerPageOptions={[5, 10, 20, 50]}
        sx={{
          fontFamily: FONT,
          color: 'text.secondary',
          fontSize: '0.72rem',
          '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': { fontFamily: FONT, fontSize: '0.72rem' },
          '& .MuiSelect-select': { fontFamily: FONT },
        }}
      />
    </Box>
  );
}
