import { useState } from 'react';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Avatar, Box, Typography, Chip, IconButton, useTheme,
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
  Select, MenuItem, TextField, Tooltip, Drawer,
} from '@mui/material';
import {
  Visibility as ViewIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Check as CheckIcon,
  Close as CloseIcon,
  ChevronLeft,
  ChevronRight,
  CalendarToday as CalendarIcon,
  ArrowForward as ArrowForwardIcon,
} from '@mui/icons-material';
import { useLanguage } from '../../context/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { getAccentColor, getLimeAlpha } from '../../theme/glowStripe';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';
const ROWS_PER_PAGE = 5;

// ── Inline editable cell ──
const EditableCell = ({ value, type = 'text', options = [], onSave, isDark, accent }) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  const handleSave = () => {
    onSave(draft);
    setEditing(false);
  };

  const handleCancel = () => {
    setDraft(value);
    setEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') handleCancel();
  };

  if (editing) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        {type === 'select' ? (
          <Select
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            size="small"
            autoFocus
            sx={{
              fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem',
              height: 28, minWidth: 100,
              '& .MuiOutlinedInput-notchedOutline': { borderColor: accent },
            }}
          >
            {options.map((opt) => (
              <MenuItem key={opt.value} value={opt.value} sx={{ fontFamily: FONT, fontSize: '0.78rem', fontWeight: 700 }}>
                {opt.label}
              </MenuItem>
            ))}
          </Select>
        ) : (
          <TextField
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
            size="small"
            sx={{
              width: 120,
              '& .MuiOutlinedInput-root': {
                fontFamily: FONT, fontWeight: 700, fontSize: '0.75rem', height: 28,
                '& fieldset': { borderColor: accent },
                '&.Mui-focused fieldset': { borderColor: accent },
              },
              '& input': { p: '4px 8px' },
            }}
          />
        )}
        <Tooltip title="Save">
          <IconButton size="small" onClick={handleSave} sx={{ color: accent, p: 0.3 }}>
            <CheckIcon sx={{ fontSize: 13 }} />
          </IconButton>
        </Tooltip>
        <Tooltip title="Cancel">
          <IconButton size="small" onClick={handleCancel} sx={{ color: 'text.disabled', p: 0.3 }}>
            <CloseIcon sx={{ fontSize: 13 }} />
          </IconButton>
        </Tooltip>
      </Box>
    );
  }

  return (
    <Tooltip title="Click to edit">
      <Box
        onClick={() => setEditing(true)}
        sx={{
          display: 'inline-flex', alignItems: 'center', gap: 0.5,
          cursor: 'pointer', borderRadius: 1, px: 0.5, mx: -0.5,
          transition: 'background 0.15s',
          '&:hover': { bgcolor: getLimeAlpha(isDark, 0.06) },
          '&:hover .edit-pencil': { opacity: 1 },
        }}
      >
        {value}
        <EditIcon className="edit-pencil" sx={{ fontSize: 10, color: accent, opacity: 0, transition: 'opacity 0.15s' }} />
      </Box>
    </Tooltip>
  );
};

// ── Delete confirmation dialog ──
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

// ── Client side panel ──
const ClientPanel = ({ client, open, onClose, isDark, accent, onViewProfile, onViewCheckIns }) => (
  <Drawer
    anchor="right"
    open={open}
    onClose={onClose}
    PaperProps={{
      sx: {
        width: 300,
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        p: 3,
        display: 'flex',
        flexDirection: 'column',
        gap: 2.5,
      },
    }}
  >
    {/* Header */}
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 2, fontSize: '0.62rem', fontFamily: FONT }}>
        CLIENT OVERVIEW
      </Typography>
      <IconButton size="small" onClick={onClose} sx={{ color: 'text.disabled' }}>
        <CloseIcon sx={{ fontSize: 16 }} />
      </IconButton>
    </Box>

    {/* Avatar + name */}
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <Avatar
        sx={{
          width: 56, height: 56,
          bgcolor: getLimeAlpha(isDark, 0.12), color: accent,
          fontSize: '1.2rem', fontWeight: 900, fontFamily: FONT,
          border: `2px solid ${getLimeAlpha(isDark, 0.25)}`,
          boxShadow: `0 0 16px ${getLimeAlpha(isDark, 0.15)}`,
        }}
      >
        {(client?.fullName || client?.name || '?')
          .split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
      </Avatar>
      <Box>
        <Typography variant="subtitle1" sx={{ fontWeight: 900, fontFamily: FONT, letterSpacing: 0.5, lineHeight: 1.2 }}>
          {client?.fullName || client?.name || '—'}
        </Typography>
        <Typography variant="caption" sx={{ color: accent, fontSize: '0.6rem', fontWeight: 700, letterSpacing: 1.5, fontFamily: FONT }}>
          {(client?.plan || client?.planType || 'Standard').toUpperCase()}
        </Typography>
      </Box>
    </Box>

    {/* Status chip */}
    <Chip
      label={client?.status === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE'}
      size="small"
      sx={{
        alignSelf: 'flex-start',
        fontSize: '0.6rem', fontWeight: 800, fontFamily: FONT, letterSpacing: 1,
        borderRadius: 1, height: 20,
        bgcolor: client?.status === 'ACTIVE' ? getLimeAlpha(isDark, 0.1) : 'rgba(255,255,255,0.05)',
        color: client?.status === 'ACTIVE' ? accent : 'text.disabled',
      }}
    />

    {/* Info rows */}
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      {client?.email && (
        <Box>
          <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.58rem', fontWeight: 800, letterSpacing: 1.5, fontFamily: FONT, display: 'block', mb: 0.3 }}>
            EMAIL
          </Typography>
          <Typography variant="caption" sx={{ fontFamily: FONT, fontSize: '0.72rem', fontWeight: 600 }}>
            {client.email}
          </Typography>
        </Box>
      )}
      <Box>
        <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.58rem', fontWeight: 800, letterSpacing: 1.5, fontFamily: FONT, display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.3 }}>
          <CalendarIcon sx={{ fontSize: 11 }} /> LAST CHECK-IN
        </Typography>
        <Typography variant="caption" sx={{ fontFamily: FONT, fontSize: '0.72rem', fontWeight: 600 }}>
          {client?.lastCheckIn || client?.last || '—'}
        </Typography>
      </Box>
    </Box>

    {/* Divider */}
    <Box sx={{ borderTop: '1px solid', borderColor: 'divider' }} />

    {/* Actions */}
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mt: 'auto' }}>
      <Button
        fullWidth
        variant="outlined"
        onClick={onViewCheckIns}
        sx={{
          fontFamily: FONT, fontWeight: 800, letterSpacing: 1.5, fontSize: '0.68rem',
          borderRadius: 1.5, border: '1px solid rgba(255,255,255,0.07)', color: 'text.secondary',
          '&:hover': { borderColor: accent, color: accent, bgcolor: getLimeAlpha(isDark, 0.06) },
        }}
      >
        VIEW CHECK-INS
      </Button>
      <Button
        fullWidth
        variant="contained"
        endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />}
        onClick={onViewProfile}
        sx={{
          bgcolor: accent, color: isDark ? '#0A0A0A' : 'white',
          fontFamily: FONT, fontWeight: 900, letterSpacing: 1.5, fontSize: '0.68rem',
          borderRadius: 1.5, boxShadow: `0 8px 20px ${getLimeAlpha(isDark, 0.25)}`,
          '&:hover': { bgcolor: accent, boxShadow: `0 8px 28px ${getLimeAlpha(isDark, 0.4)}` },
        }}
      >
        VIEW FULL PROFILE
      </Button>
    </Box>
  </Drawer>
);

const ClientTable = ({
  clients,
  page,
  totalPages,
  onPageChange,
  useBackendPagination = false,
  onDeleteClient,
  onUpdateClient,
}) => {
  const theme = useTheme();
  const { t, isRTL } = useLanguage();
  const navigate = useNavigate();
  const isDark = theme.palette.mode === 'dark';
  const accent = getAccentColor(isDark);

  // ── local state ──
  const [localPage, setLocalPage] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [panelClient, setPanelClient] = useState(null);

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

  const handleUpdate = (clientId, field, value) => {
    if (onUpdateClient) {
      onUpdateClient(clientId, { [field]: value });
    }
    // TODO: call backend endpoint when ready — zomilek mesh hatag da dlwaqty
  };

  const iconBtnSx = {
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: 1.5, color: 'text.disabled', transition: 'all 0.2s',
  };

  return (
    <>
      <TableContainer>
        <Table sx={{ minWidth: 650 }}>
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
              <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>{t('coach.clients.last_checkin')}</TableCell>
              <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>{t('coach.clients.plan_type')}</TableCell>
              <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>{t('coach.clients.actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {displayedClients.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} sx={{ textAlign: 'center', py: 6, border: 0 }}>
                  <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, letterSpacing: 1, fontSize: '0.7rem' }}>
                    NO CLIENTS FOUND
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              displayedClients.map((row, index) => (
                <TableRow
                  key={row._id || index}
                  onClick={() => setPanelClient(row)}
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
                        {(row.fullName || row.name)?.split(' ').map((n) => n[0]).join('') || '?'}
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, fontFamily: FONT, fontSize: '0.82rem' }}>
                          {row.fullName || row.name}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.65rem' }}>
                          {row.email}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>

                  {/* Status — editable */}
                  <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }} onClick={(e) => e.stopPropagation()}>
                    <EditableCell
                      isDark={isDark} accent={accent} type="select"
                      value={row.status || 'INACTIVE'}
                      options={[
                        { value: 'ACTIVE', label: t('coach.clients.status_active') },
                        { value: 'INACTIVE', label: t('coach.clients.status_inactive') },
                      ]}
                      onSave={(val) => handleUpdate(row._id || row.id, 'status', val)}
                    >
                      <Chip
                        label={row.status === 'ACTIVE' ? t('coach.clients.status_active') : t('coach.clients.status_inactive')}
                        size="small"
                        sx={{
                          fontSize: '0.6rem', fontWeight: 800, fontFamily: FONT,
                          letterSpacing: 1, borderRadius: 1, height: 18,
                          bgcolor: row.status === 'ACTIVE' ? getLimeAlpha(isDark, 0.1) : 'rgba(255,255,255,0.05)',
                          color: row.status === 'ACTIVE' ? accent : 'text.disabled',
                          pointerEvents: 'none',
                        }}
                      />
                    </EditableCell>
                  </TableCell>

                  {/* Last Check-in */}
                  <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>
                    <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.78rem', fontFamily: FONT }}>
                      {row.last || row.lastCheckIn || '—'}
                    </Typography>
                  </TableCell>

                  {/* Plan — editable */}
                  <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }} onClick={(e) => e.stopPropagation()}>
                    <EditableCell
                      isDark={isDark} accent={accent} type="text"
                      value={row.plan || row.planType || 'N/A'}
                      onSave={(val) => handleUpdate(row._id || row.id, 'plan', val)}
                    >
                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: 800, fontFamily: FONT, fontSize: '0.6rem', letterSpacing: 1,
                          bgcolor: getLimeAlpha(isDark, 0.06), color: accent,
                          px: 1, py: 0.4, borderRadius: 1, pointerEvents: 'none',
                        }}
                      >
                        {(row.plan || row.planType || 'N/A').toUpperCase()}
                      </Typography>
                    </EditableCell>
                  </TableCell>

                  {/* Actions */}
                  <TableCell align={isRTL ? 'right' : 'left'} onClick={(e) => e.stopPropagation()}>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      {/* Eye icon — check-ins */}
                      <Tooltip title="Check-ins">
                        <IconButton
                          size="small"
                          onClick={() => navigate('/coach/dashboard/check-ins')}
                          sx={{ ...iconBtnSx, '&:hover': { borderColor: '#3b82f6', color: '#3b82f6', bgcolor: 'rgba(59,130,246,0.06)' } }}
                        >
                          <ViewIcon sx={{ fontSize: 14 }} />
                        </IconButton>
                      </Tooltip>
                      {/* Edit icon */}
                      <Tooltip title="Edit">
                        <IconButton
                          size="small"
                          sx={{ ...iconBtnSx, '&:hover': { borderColor: accent, color: accent, bgcolor: getLimeAlpha(isDark, 0.06) } }}
                        >
                          <EditIcon sx={{ fontSize: 14 }} />
                        </IconButton>
                      </Tooltip>
                      {/* Delete */}
                      <Tooltip title="Remove Client">
                        <IconButton
                          size="small"
                          onClick={() => setDeleteTarget(row)}
                          sx={{ ...iconBtnSx, '&:hover': { borderColor: 'error.main', color: 'error.main', bgcolor: 'rgba(239,68,68,0.06)' } }}
                        >
                          <DeleteIcon sx={{ fontSize: 14 }} />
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

      {/* ── Pagination ── */}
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

      {/* ── Delete Confirmation Dialog ── */}
      <DeleteDialog
        open={Boolean(deleteTarget)}
        clientName={deleteTarget?.fullName || deleteTarget?.name || ''}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
        isDark={isDark}
      />

      {/* ── Client Side Panel ── */}
      <ClientPanel
        open={Boolean(panelClient)}
        client={panelClient}
        onClose={() => setPanelClient(null)}
        isDark={isDark}
        accent={accent}
        onViewCheckIns={() => {
          setPanelClient(null);
          navigate('/coach/dashboard/check-ins');
        }}
        onViewProfile={() => {
          const id = panelClient?._id || panelClient?.id;
          setPanelClient(null);
          navigate(`/coach/dashboard/clients/${id}`);
        }}
      />
    </>
  );
};

export default ClientTable;