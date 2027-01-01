import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Avatar, Box, Typography, IconButton, useTheme, Tooltip,
} from '@mui/material';
import {
  Visibility as ViewIcon,
  ChevronLeft,
  ChevronRight,
} from '@mui/icons-material';
import { useLanguage } from '../../../context/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { getAccentColor, getLimeAlpha } from '../../../theme/glowStripe';

import { formatDate } from '../../../utils/formatDate';
import ClientStatusChip from './ClientStatusChip';
import EmptyState from '../../ui/EmptyState';

const ROWS_PER_PAGE = 5;

const ClientTable = ({ clients, page, totalPages, onPageChange }) => {
  const theme = useTheme();
  const { t, isRTL, lang } = useLanguage();
  const navigate = useNavigate();
  const isDark = theme.palette.mode === 'dark';
  const accent = getAccentColor(isDark);

  const isPrevDisabled = page <= 1;
  const isNextDisabled = page >= totalPages;
  const fromCount = (page - 1) * ROWS_PER_PAGE + 1;
  const toCount = fromCount + clients.length - 1;

  const iconBtnSx = {
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: 1.5, color: 'text.disabled', transition: 'all 0.2s',
  };

  const goToProfile = (id) => navigate(`/coach/dashboard/clients/${id}`);

  return (
    <>
      <TableContainer>
        <Table sx={{ minWidth: 580 }}>
          <TableHead>
            <TableRow sx={{
              '& th': {
                color: 'text.disabled', fontSize: '0.62rem', fontWeight: 800,
                py: 1.5, letterSpacing: isRTL ? 0 : 2, textTransform: 'uppercase', borderBottom: '1px solid', borderColor: 'divider',
              },
            }}>
              <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>{t('coach.clients.client_name')}</TableCell>
              <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>{t('coach.clients.status')}</TableCell>
              <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>{t('coach.clients.ends')}</TableCell>
              <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>{t('coach.clients.joined')}</TableCell>
              <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>{t('coach.clients.actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {clients.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} sx={{ textAlign: 'center', py: 0, border: 0 }}>
                  <EmptyState title={t('common.empty.no_clients')} subtitle={t('common.empty.no_clients_subtitle')} />
                </TableCell>
              </TableRow>
            ) : (
              clients.map((row, index) => (
                <TableRow
                  key={row._id || index}
                  onClick={() => goToProfile(row._id)}
                  sx={{
                    '&:last-child td': { border: 0 },
                    '&:hover': { bgcolor: getLimeAlpha(isDark, 0.03) },
                    transition: 'background-color 0.2s ease',
                    '& td': { borderBottom: '1px solid', borderColor: 'divider', py: 1.5 },
                    cursor: 'pointer',
                  }}
                >
                  {/* Name */}
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar
                        sx={{
                          bgcolor: getLimeAlpha(isDark, 0.1), color: accent,
                          fontWeight: 800, fontSize: '0.65rem', width: 36, height: 36,
                          border: `1px solid ${getLimeAlpha(isDark, 0.2)}`,
                        }}
                      >
                        {(row.profile?.fullName || row.username || '?').split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, fontSize: '0.82rem' }}>
                          {row.profile?.fullName || row.username || '—'}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.65rem' }}>
                          {row.email}
                        </Typography>
                        {!row.isEmailVerified && (
                          <Typography variant="caption" sx={{ color: 'warning.main', fontSize: '0.65rem', display: 'block' }}>
                            {t('coach.clients.email_unverified')}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </TableCell>

                  {/* Status */}
                  <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>
                    <ClientStatusChip client={row} />
                  </TableCell>

                  {/* Subscription end */}
                  <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>
                    <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.78rem', color: 'text.secondary' }}>
                      {formatDate(row.subscription?.endsAt, lang)}
                    </Typography>
                  </TableCell>

                  {/* Joined At */}
                  <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>
                    <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.78rem', color: 'text.secondary' }}>
                      {formatDate(row.createdAt, lang)}
                    </Typography>
                  </TableCell>

                  {/* Actions */}
                  <TableCell align={isRTL ? 'right' : 'left'} onClick={(e) => e.stopPropagation()}>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <Tooltip title={t('coach.clients.view_profile')}>
                        <IconButton
                          size="small"
                          onClick={() => goToProfile(row._id)}
                          sx={{ ...iconBtnSx, '&:hover': { borderColor: accent, color: accent, bgcolor: getLimeAlpha(isDark, 0.06) } }}
                        >
                          <ViewIcon sx={{ fontSize: 14 }} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 2, py: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 700, fontSize: '0.62rem', letterSpacing: 1 }}>
            {fromCount}–{toCount}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton size="small" disabled={isPrevDisabled} onClick={() => onPageChange(page - 1)}
              sx={{ ...iconBtnSx, borderColor: isPrevDisabled ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.07)', '&:hover:not(:disabled)': { borderColor: accent, color: accent, bgcolor: getLimeAlpha(isDark, 0.06) } }}>
              {isRTL ? <ChevronRight sx={{ fontSize: 16 }} /> : <ChevronLeft sx={{ fontSize: 16 }} />}
            </IconButton>
            <IconButton size="small" disabled={isNextDisabled} onClick={() => onPageChange(page + 1)}
              sx={{ ...iconBtnSx, borderColor: isNextDisabled ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.07)', '&:hover:not(:disabled)': { borderColor: accent, color: accent, bgcolor: getLimeAlpha(isDark, 0.06) } }}>
              {isRTL ? <ChevronLeft sx={{ fontSize: 16 }} /> : <ChevronRight sx={{ fontSize: 16 }} />}
            </IconButton>
          </Box>
        </Box>
      )}
    </>
  );
};

export default ClientTable;
