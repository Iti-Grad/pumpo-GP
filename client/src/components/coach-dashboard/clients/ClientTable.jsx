import { useState } from 'react';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Avatar, Box, Typography, Chip, IconButton, useTheme,
  Dialog, DialogTitle, DialogContent, DialogActions, Button, Tooltip,
} from '@mui/material';
import {
  Visibility as ViewIcon,
  Delete as DeleteIcon,
  ChevronLeft,
  ChevronRight,
} from '@mui/icons-material';
import { useLanguage } from '../../../context/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { getAccentColor, getLimeAlpha, FONT } from '../../../theme/glowStripe';
import EmptyState from '../../ui/EmptyState';

const ROWS_PER_PAGE = 5;

const DeleteDialog = ({ open, clientName, onConfirm, onCancel, isDark }) => (
  <Dialog
    open={open}
    onClose={onCancel}
    PaperProps={{
      sx: {
        bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider',
        borderRadius: 3, boxShadow: '0 24px 64px rgba(0,0,0,0.4)', minWidth: 340,
      },
    }}
  >
    <DialogTitle sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1rem', letterSpacing: 0.5, pb: 1 }}>
      Remove Client
    </DialogTitle>
    <DialogContent>
      <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
        Are you sure you want to remove{' '}
        <strong style={{ color: isDark ? '#fff' : '#000' }}>{clientName}</strong>{' '}
        from your roster? This action cannot be undone.
      </Typography>
    </DialogContent>
    <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
      <Button
        onClick={onCancel}
        sx={{
          fontFamily: FONT, fontWeight: 800, fontSize: '0.72rem', letterSpacing: 1.5,
          color: 'text.secondary', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 1.5,
          '&:hover': { borderColor: 'divider', bgcolor: getLimeAlpha(isDark, 0.04) },
        }}
      >
        Cancel
      </Button>
      <Button
        onClick={onConfirm}
        variant="contained"
        sx={{
          fontFamily: FONT, fontWeight: 900, fontSize: '0.72rem', letterSpacing: 1.5,
          bgcolor: 'error.main', color: '#fff', borderRadius: 1.5,
          '&:hover': { bgcolor: 'error.dark' },
        }}
      >
        Remove
      </Button>
    </DialogActions>
  </Dialog>
);

const ClientTable = ({
  clients,
  page,
  totalPages,
  onPageChange,
  useBackendPagination = false,
  onDeleteClient,
}) => {
  const theme = useTheme();
  const { t, isRTL } = useLanguage();
  const navigate = useNavigate();
  const isDark = theme.palette.mode === 'dark';
  const accent = getAccentColor(isDark);

  const [localPage, setLocalPage] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const isBackend = useBackendPagination;

  const displayedClients = isBackend
    ? clients
    : clients.slice(localPage * ROWS_PER_PAGE, localPage * ROWS_PER_PAGE + ROWS_PER_PAGE);

  const totalPagesCount = isBackend ? totalPages : Math.ceil(clients.length / ROWS_PER_PAGE);

  const handlePrev = () => isBackend ? onPageChange(page - 1) : setLocalPage((p) => p - 1);
  const handleNext = () => isBackend ? onPageChange(page + 1) : setLocalPage((p) => p + 1);
  const isPrevDisabled = isBackend ? page <= 1 : localPage === 0;
  const isNextDisabled = isBackend ? page >= totalPages : localPage >= totalPagesCount - 1;

  const fromCount = isBackend ? (page - 1) * ROWS_PER_PAGE + 1 : localPage * ROWS_PER_PAGE + 1;
  const toCount = isBackend
    ? (page - 1) * ROWS_PER_PAGE + displayedClients.length
    : Math.min((localPage + 1) * ROWS_PER_PAGE, clients.length);

  const handleDeleteConfirm = () => {
    if (deleteTarget && onDeleteClient) {
      onDeleteClient(deleteTarget._id || deleteTarget.id);
    }
    setDeleteTarget(null);
  };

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
                py: 1.5, letterSpacing: isRTL ? 0 : 2, fontFamily: FONT,
                textTransform: 'uppercase', borderBottom: '1px solid', borderColor: 'divider',
              },
            }}>
              <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>{t('coach.clients.client_name')}</TableCell>
              <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>{t('coach.clients.status')}</TableCell>
              <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>Joined</TableCell>
              <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>{t('coach.clients.actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {displayedClients.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} sx={{ textAlign: 'center', py: 0, border: 0 }}>
                  <EmptyState title={t('common.empty.no_clients')} subtitle={t('common.empty.no_clients_subtitle')} />
                </TableCell>
              </TableRow>
            ) : (
              displayedClients.map((row, index) => (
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
                          fontFamily: FONT, border: `1px solid ${getLimeAlpha(isDark, 0.2)}`,
                        }}
                      >
                        {(row.profile?.fullName || row.username || '?').split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, fontFamily: FONT, fontSize: '0.82rem' }}>
                          {row.profile?.fullName || row.username || '—'}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.65rem' }}>
                          {row.email}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>

                  {/* Status */}
                  <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>
                    <Chip
                      label={!row.isRestricted ? t('coach.clients.status_active') : t('coach.clients.status_inactive')}
                      size="small"
                      sx={{
                        fontSize: '0.6rem', fontWeight: 800, fontFamily: FONT,
                        letterSpacing: 1, borderRadius: 1, height: 18,
                        bgcolor: !row.isRestricted ? getLimeAlpha(isDark, 0.1) : 'rgba(255,255,255,0.05)',
                        color: !row.isRestricted ? accent : 'text.disabled',
                      }}
                    />
                  </TableCell>

                  {/* Joined At */}
                  <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>
                    <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.78rem', fontFamily: FONT, color: 'text.secondary' }}>
                      {row.createdAt
                        ? new Date(row.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                        : '—'}
                    </Typography>
                  </TableCell>

                  {/* Actions */}
                  <TableCell align={isRTL ? 'right' : 'left'} onClick={(e) => e.stopPropagation()}>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <Tooltip title="View profile">
                        <IconButton
                          size="small"
                          onClick={() => goToProfile(row._id)}
                          sx={{ ...iconBtnSx, '&:hover': { borderColor: accent, color: accent, bgcolor: getLimeAlpha(isDark, 0.06) } }}
                        >
                          <ViewIcon sx={{ fontSize: 14 }} />
                        </IconButton>
                      </Tooltip>
                      {onDeleteClient && (
                        <Tooltip title="Remove client">
                          <IconButton
                            size="small"
                            onClick={() => setDeleteTarget(row)}
                            sx={{ ...iconBtnSx, '&:hover': { borderColor: 'error.main', color: 'error.main', bgcolor: 'rgba(239,68,68,0.06)' } }}
                          >
                            <DeleteIcon sx={{ fontSize: 14 }} />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      {totalPagesCount > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 2, py: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, fontWeight: 700, fontSize: '0.62rem', letterSpacing: 1 }}>
            {fromCount}–{toCount}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton size="small" disabled={isPrevDisabled} onClick={handlePrev}
              sx={{ ...iconBtnSx, borderColor: isPrevDisabled ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.07)', '&:hover:not(:disabled)': { borderColor: accent, color: accent, bgcolor: getLimeAlpha(isDark, 0.06) } }}>
              {isRTL ? <ChevronRight sx={{ fontSize: 16 }} /> : <ChevronLeft sx={{ fontSize: 16 }} />}
            </IconButton>
            <IconButton size="small" disabled={isNextDisabled} onClick={handleNext}
              sx={{ ...iconBtnSx, borderColor: isNextDisabled ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.07)', '&:hover:not(:disabled)': { borderColor: accent, color: accent, bgcolor: getLimeAlpha(isDark, 0.06) } }}>
              {isRTL ? <ChevronLeft sx={{ fontSize: 16 }} /> : <ChevronRight sx={{ fontSize: 16 }} />}
            </IconButton>
          </Box>
        </Box>
      )}

      {onDeleteClient && (
        <DeleteDialog
          open={Boolean(deleteTarget)}
          clientName={deleteTarget?.profile?.fullName || deleteTarget?.username || ''}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
          isDark={isDark}
        />
      )}
    </>
  );
};

export default ClientTable;
