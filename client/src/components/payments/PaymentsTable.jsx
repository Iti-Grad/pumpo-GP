import { Avatar, Box, Chip, Skeleton, Table, TableBody, TableCell, TableHead, TablePagination, TableRow, Typography } from '@mui/material';
import { getLimeAlpha, getGlowStripe } from '../../theme/glowStripe';

import { formatDate } from '../../utils/formatDate';
import { formatMoney } from '../../utils/formatMoney';
import EmptyState from '../ui/EmptyState';
import { PAYMENT_STATUS } from './paymentStatus';

/** Payments for the coach (showClient) or for one client */
export default function PaymentsTable({ payments, isLoading, total, page, rowsPerPage, onPageChange, onRowsPerPageChange, onRowClick, showClient = false, isDark, accent, isRTL, lang, t }) {
  const columns = showClient ? 6 : 5;
  const cellSx = { fontSize: '0.8rem', fontWeight: 600, borderColor: 'divider', textAlign: isRTL ? 'right' : 'left' };
  const headSx = { ...cellSx, fontWeight: 900, fontSize: '0.6rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.disabled', pb: 1 };

  return (
    <>
      <Box sx={{ ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3, overflowX: 'auto', bgcolor: 'background.paper' }}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)' }}>
              {showClient && <TableCell sx={headSx}>{t('payments.col_client')}</TableCell>}
              <TableCell sx={headSx}>{t('payments.col_package')}</TableCell>
              <TableCell sx={headSx}>{t('payments.col_amount')}</TableCell>
              <TableCell sx={headSx}>{t('payments.col_method')}</TableCell>
              <TableCell sx={headSx}>{t('payments.col_status')}</TableCell>
              <TableCell sx={{ ...headSx, textAlign: isRTL ? 'left' : 'right' }}>{t('payments.col_date')}</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {isLoading
              ? [0, 1, 2, 3, 4].map((i) => (
                  <TableRow key={i}>
                    {Array.from({ length: columns }, (_, j) => (
                      <TableCell key={j} sx={cellSx}>
                        <Skeleton variant="text" sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              : payments.length === 0
                ? (
                  <TableRow>
                    <TableCell colSpan={columns} sx={{ border: 0, py: 0 }}>
                      <EmptyState title={t('payments.empty')} />
                    </TableCell>
                  </TableRow>
                )
                : payments.map((p, i) => {
                    const clientName = p.userId?.profile?.fullName || p.userId?.username || p.userId?.email || '—';
                    const initials   = clientName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
                    const meta       = PAYMENT_STATUS[p.status];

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

                        {showClient && (
                        <TableCell sx={cellSx}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                            <Avatar sx={{ width: 28, height: 28, bgcolor: `${accent}18`, color: accent, fontSize: '0.6rem', fontWeight: 800, border: `1px solid ${accent}25`, flexShrink: 0 }}>
                              {initials}
                            </Avatar>
                            <Typography sx={{ fontWeight: 700, fontSize: '0.78rem' }}>
                              {clientName}
                            </Typography>
                          </Box>
                        </TableCell>
                        )}

                        <TableCell sx={cellSx}>{p.packageTitle}</TableCell>

                        {/* Amount */}
                        <TableCell sx={{ ...cellSx, fontWeight: 900, whiteSpace: 'nowrap', color: meta.color, textDecoration: p.status === 'voided' ? 'line-through' : 'none' }}>
                          {formatMoney(p.amount, lang, p.currency)}
                        </TableCell>

                        {/* Method */}
                        <TableCell sx={{ ...cellSx, color: 'text.secondary' }}>
                          {t(`payments.method_${p.paymentMethod}`)}
                        </TableCell>

                        {/* Status */}
                        <TableCell sx={cellSx}>
                          <Chip
                            icon={meta.icon}
                            label={t(`payments.status_${p.status}`)}
                            size="small"
                            sx={{ height: 20, fontSize: '0.58rem', fontWeight: 800, letterSpacing: 0.5, bgcolor: `${meta.color}18`, color: meta.color, borderRadius: 1, '& .MuiChip-icon': { color: 'inherit' } }}
                          />
                        </TableCell>

                        {/* Date */}
                        <TableCell sx={{ ...cellSx, textAlign: isRTL ? 'left' : 'right', color: 'text.disabled' }}>
                          {formatDate(p.createdAt, lang)}
                        </TableCell>
                      </TableRow>
                    );
                  })
            }
          </TableBody>
        </Table>
      </Box>

      <TablePagination
        labelRowsPerPage={t('payments.rows')}
        component="div"
        count={total}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={onPageChange}
        onRowsPerPageChange={onRowsPerPageChange}
        rowsPerPageOptions={[5, 10, 20, 50]}
        sx={{
          color: 'text.secondary', fontSize: '0.72rem',
          '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': { fontSize: '0.72rem' },
          '& .MuiSelect-select': {},
        }}
      />
    </>
  );
}
