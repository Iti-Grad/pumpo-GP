import { Avatar, Box, Chip, Skeleton, Table, TableBody, TableCell, TableHead, TablePagination, TableRow, Typography } from '@mui/material';
import {
  CheckCircleOutlined as CompletedIcon,
  HourglassEmpty as PendingIcon,
  CancelOutlined as FailedIcon,
} from '@mui/icons-material';
import { getLimeAlpha, getGlowStripe } from '../../../theme/glowStripe';
import EmptyState from '../../ui/EmptyState';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const STATUS_META = {
  completed: { labelKey: 'customer.payments.status_completed', color: '#22c55e', icon: <CompletedIcon sx={{ fontSize: 12 }} /> },
  pending:   { labelKey: 'customer.payments.status_pending',   color: '#f59e0b', icon: <PendingIcon   sx={{ fontSize: 12 }} /> },
  failed:    { labelKey: 'customer.payments.status_failed',    color: '#ef4444', icon: <FailedIcon    sx={{ fontSize: 12 }} /> },
};

export default function PaymentsTable({
  payments,
  isLoading,
  total,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  isDark,
  accent,
  isRTL,
  t,
  onRowClick,
}) {
  const cellSx = { fontFamily: FONT, fontSize: '0.8rem', fontWeight: 600, borderColor: 'divider', textAlign: isRTL ? 'right' : 'left' };
  const headSx = { ...cellSx, fontWeight: 900, fontSize: '0.6rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.disabled', pb: 1 };

  return (
    <>
      <Box sx={{ ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3, overflow: 'hidden', bgcolor: 'background.paper' }}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)' }}>
              <TableCell sx={headSx}>{t('customer.payments.col_coach')}</TableCell>
              <TableCell sx={headSx}>{t('customer.payments.col_amount')}</TableCell>
              <TableCell sx={headSx}>{t('customer.payments.col_method')}</TableCell>
              <TableCell sx={headSx}>{t('customer.payments.col_status')}</TableCell>
              <TableCell sx={{ ...headSx, textAlign: isRTL ? 'left' : 'right' }}>{t('customer.payments.col_date')}</TableCell>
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
                    <TableCell colSpan={5} sx={{ border: 0, py: 0 }}>
                      <EmptyState title={t('customer.payments.empty')} />
                    </TableCell>
                  </TableRow>
                )
                : payments.map((p, i) => {
                    const coachName = p.coachId?.profile?.fullName || p.coachId?.username || p.coachId?.email || '—';
                    const initials  = coachName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
                    const meta      = STATUS_META[p.status] || STATUS_META.pending;

                    return (
                      <TableRow
                        key={p._id || i}
                        onClick={() => onRowClick?.(p._id)}
                        sx={{
                          cursor: onRowClick ? 'pointer' : 'default',
                          '&:hover': { bgcolor: getLimeAlpha(isDark, 0.02) },
                          '&:last-child td': { border: 0 },
                        }}
                      >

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
                          {p.paymentMethod ? t(`customer.payments.method_${p.paymentMethod}`, { defaultValue: p.paymentMethod }) : '—'}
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
        onPageChange={onPageChange}
        onRowsPerPageChange={onRowsPerPageChange}
        rowsPerPageOptions={[5, 10, 20, 50]}
        sx={{
          fontFamily: FONT, color: 'text.secondary', fontSize: '0.72rem',
          '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': { fontFamily: FONT, fontSize: '0.72rem' },
          '& .MuiSelect-select': { fontFamily: FONT },
        }}
      />
    </>
  );
}