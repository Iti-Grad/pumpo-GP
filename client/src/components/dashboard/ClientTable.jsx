import React from 'react';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Avatar, Box, Typography, Chip, IconButton, useTheme, Button,
} from '@mui/material';
import { Visibility as ViewIcon, Edit as EditIcon, ChevronLeft, ChevronRight } from '@mui/icons-material';
import { useLanguage } from '../../context/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { getAccentColor, getLimeAlpha } from '../../theme/glowStripe';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';
const ROWS_PER_PAGE = 5;

const ClientTable = ({ clients }) => {
  const theme = useTheme();
  const { t, isRTL } = useLanguage();
  const navigate = useNavigate();
  const isDark = theme.palette.mode === 'dark';
  const accent = getAccentColor(isDark);

  const [page, setPage] = React.useState(0);
  const totalPages = Math.ceil(clients.length / ROWS_PER_PAGE);
  const paginated = clients.slice(page * ROWS_PER_PAGE, page * ROWS_PER_PAGE + ROWS_PER_PAGE);

  return (
    <Box>
      <TableContainer>
        <Table sx={{ minWidth: 650 }}>
          <TableHead>
            <TableRow sx={{
              '& th': {
                color: 'text.disabled',
                fontSize: '0.62rem',
                fontWeight: 800,
                py: 1.5,
                letterSpacing: isRTL ? 0 : 2,
                fontFamily: FONT,
                textTransform: 'uppercase',
                borderBottom: '1px solid',
                borderColor: 'divider',
              }
            }}>
              <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>{t('coach.clients.client_name')}</TableCell>
              <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>{t('coach.clients.status')}</TableCell>
              <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>{t('coach.clients.last_checkin')}</TableCell>
              <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>{t('coach.clients.plan_type')}</TableCell>
              <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>{t('coach.clients.actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginated.map((row, index) => (
              <TableRow
                key={index}
                sx={{
                  '&:last-child td': { border: 0 },
                  '&:hover': { bgcolor: getLimeAlpha(isDark, 0.03) },
                  transition: 'background-color 0.2s ease',
                  '& td': { borderBottom: '1px solid', borderColor: 'divider', py: 1.5 },
                }}
              >
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar
                      sx={{
                        bgcolor: getLimeAlpha(isDark, 0.1),
                        color: accent,
                        fontWeight: 800,
                        fontSize: '0.65rem',
                        width: 36,
                        height: 36,
                        fontFamily: FONT,
                        border: `1px solid ${getLimeAlpha(isDark, 0.2)}`,
                      }}
                    >
                      {row.name.split(' ').map(n => n[0]).join('')}
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, fontFamily: FONT, fontSize: '0.82rem' }}>
                        {row.name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: '0.65rem' }}>
                        {row.email}
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>

                <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>
                  <Chip
                    label={row.status === 'ACTIVE' ? t('coach.clients.status_active') : t('coach.clients.status_inactive')}
                    size="small"
                    sx={{
                      fontSize: '0.6rem',
                      fontWeight: 800,
                      fontFamily: FONT,
                      letterSpacing: 1,
                      borderRadius: 1,
                      height: 18,
                      bgcolor: row.status === 'ACTIVE' ? getLimeAlpha(isDark, 0.1) : 'rgba(255,255,255,0.05)',
                      color: row.status === 'ACTIVE' ? accent : 'text.disabled',
                    }}
                  />
                </TableCell>

                <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.78rem', fontFamily: FONT }}>
                    {row.last}
                  </Typography>
                </TableCell>

                <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 800,
                      fontFamily: FONT,
                      fontSize: '0.6rem',
                      letterSpacing: 1,
                      bgcolor: getLimeAlpha(isDark, 0.06),
                      color: accent,
                      px: 1,
                      py: 0.4,
                      borderRadius: 1,
                    }}
                  >
                    {row.plan.toUpperCase()}
                  </Typography>
                </TableCell>

                <TableCell align={isRTL ? 'right' : 'left'}>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <IconButton
                      size="small"
                      onClick={() => navigate('/coach/dashboard/check-ins')}
                      sx={{
                        border: '1px solid rgba(255,255,255,0.07)',
                        borderRadius: 1.5,
                        color: 'text.disabled',
                        transition: 'all 0.2s',
                        '&:hover': { borderColor: accent, color: accent, bgcolor: getLimeAlpha(isDark, 0.06) },
                      }}
                    >
                      <ViewIcon sx={{ fontSize: 14 }} />
                    </IconButton>
                    <IconButton
                      size="small"
                      sx={{
                        border: '1px solid rgba(255,255,255,0.07)',
                        borderRadius: 1.5,
                        color: 'text.disabled',
                        transition: 'all 0.2s',
                        '&:hover': { borderColor: accent, color: accent, bgcolor: getLimeAlpha(isDark, 0.06) },
                      }}
                    >
                      <EditIcon sx={{ fontSize: 14 }} />
                    </IconButton>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* ── Pagination ── */}
      {totalPages > 1 && (
        <Box sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          px: 2,
          py: 1.5,
          borderTop: '1px solid',
          borderColor: 'divider',
        }}>
          <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, fontWeight: 700, fontSize: '0.62rem', letterSpacing: 1 }}>
            {page * ROWS_PER_PAGE + 1}–{Math.min((page + 1) * ROWS_PER_PAGE, clients.length)} of {clients.length}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton
              size="small"
              disabled={page === 0}
              onClick={() => setPage(p => p - 1)}
              sx={{
                border: '1px solid',
                borderColor: page === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.07)',
                borderRadius: 1.5,
                color: page === 0 ? 'text.disabled' : 'text.secondary',
                transition: 'all 0.2s',
                '&:hover:not(:disabled)': { borderColor: accent, color: accent, bgcolor: getLimeAlpha(isDark, 0.06) },
              }}
            >
              {isRTL ? <ChevronRight sx={{ fontSize: 16 }} /> : <ChevronLeft sx={{ fontSize: 16 }} />}
            </IconButton>
            <IconButton
              size="small"
              disabled={page === totalPages - 1}
              onClick={() => setPage(p => p + 1)}
              sx={{
                border: '1px solid',
                borderColor: page === totalPages - 1 ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.07)',
                borderRadius: 1.5,
                color: page === totalPages - 1 ? 'text.disabled' : 'text.secondary',
                transition: 'all 0.2s',
                '&:hover:not(:disabled)': { borderColor: accent, color: accent, bgcolor: getLimeAlpha(isDark, 0.06) },
              }}
            >
              {isRTL ? <ChevronLeft sx={{ fontSize: 16 }} /> : <ChevronRight sx={{ fontSize: 16 }} />}
            </IconButton>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default ClientTable;