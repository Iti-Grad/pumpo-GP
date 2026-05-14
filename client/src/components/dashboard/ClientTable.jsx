import React from 'react';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Avatar, Box, Typography, Chip, IconButton, useTheme
} from '@mui/material';
import { Visibility as ViewIcon, Edit as EditIcon } from '@mui/icons-material';
import { useLanguage } from '../../context/LanguageContext';

const ClientTable = ({ clients }) => {
  const theme = useTheme();
  const { t, isRTL } = useLanguage();

  return (
    <TableContainer>
      <Table sx={{ minWidth: 650 }}>
        <TableHead>
          <TableRow sx={{ '& th': { color: 'text.secondary', fontSize: '0.75rem', fontWeight: 800, py: 2, letterSpacing: isRTL ? 0 : 1 } }}>
            <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>{t('coach.clients.client_name')}</TableCell>
            <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>{t('coach.clients.status')}</TableCell>
            <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>{t('coach.clients.last_checkin')}</TableCell>
            <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>{t('coach.clients.plan_type')}</TableCell>
            <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>{t('coach.clients.actions')}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {clients.map((row, index) => (
            <TableRow key={index} sx={{
              '&:last-child td, &:last-child th': { border: 0 },
              '&:hover': { bgcolor: 'action.hover' },
              transition: 'background-color 0.2s ease'
            }}>
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, }}>
                  <Avatar
                    sx={{
                      bgcolor: `${theme.palette.primary.main}15`,
                      color: 'primary.main',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      width: 40, height: 40
                    }}
                  >
                    {row.name.split(' ').map(n => n[0]).join('')}
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{row.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{row.email}</Typography>
                  </Box>
                </Box>
              </TableCell>
              <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>
                <Chip
                  label={row.status === 'ACTIVE' ? t('coach.clients.status_active') : t('coach.clients.status_inactive')}
                  size="small"
                  sx={{
                    fontSize: '0.65rem',
                    fontWeight: 800,
                    bgcolor: row.status === 'ACTIVE' ? `${theme.palette.primary.main}15` : 'action.selected',
                    color: row.status === 'ACTIVE' ? 'primary.main' : 'text.secondary',
                    borderRadius: 1.5
                  }}
                />
              </TableCell>
              <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>{row.last}</Typography>
              </TableCell>
              <TableCell sx={{ textAlign: isRTL ? 'right' : 'left' }}>
                <Typography variant="caption" sx={{ fontWeight: 700, opacity: 0.8, bgcolor: 'action.hover', px: 1, py: 0.5, borderRadius: 1 }}>
                  {row.plan.toUpperCase()}
                </Typography>
              </TableCell>
              <TableCell align={isRTL ? 'left' : 'right'}>
                <IconButton size="small" sx={{ [isRTL ? 'ml' : 'mr']: 1, color: 'text.secondary', '&:hover': { color: 'primary.main' } }}>
                  <ViewIcon fontSize="small" />
                </IconButton>
                <IconButton size="small" sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}>
                  <EditIcon fontSize="small" />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default ClientTable;
