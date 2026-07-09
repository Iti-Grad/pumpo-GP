import { Avatar, Box, Divider, InputBase, Skeleton, Typography } from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import { getLimeAlpha } from '../../../theme/glowStripe';
import EmptyState from '../../ui/EmptyState';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

export default function ClientPanel({ clients, isLoading = false, selectedClient, onSelect, search, onSearch, isDark, accent, isRTL, t }) {
  const filtered = clients.filter((c) => {
    const name = (c.profile?.fullName || c.username || c.email || '').toLowerCase();
    return name.includes(search.toLowerCase());
  });
  return (
    <Box
      sx={{
        width: 260,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        position: 'sticky',
        top: 0,
        borderRight: isRTL ? 'none' : '1px solid',
        borderLeft:  isRTL ? '1px solid' : 'none',
        borderColor: 'divider',
        bgcolor: isDark ? 'rgba(255,255,255,0.01)' : 'rgba(0,0,0,0.01)',
      }}
    >
      {/* Header + search */}
      <Box sx={{ px: 2, pt: 2.5, pb: 1.5, textAlign: isRTL ? 'right' : 'left' }}>
        <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 2.5, fontSize: '0.6rem', fontFamily: FONT, textTransform: 'uppercase', display: 'block', mb: 1 }}>
          {t('coach.logs.all_clients')}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1.5, py: 0.8, borderRadius: 1.5, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', flexDirection: isRTL ? 'row-reverse' : 'row' }}>
          <SearchIcon sx={{ fontSize: 14, color: 'text.disabled', flexShrink: 0 }} />
          <InputBase
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder={t('coach.clients.search')}
            sx={{ fontSize: '0.72rem', fontFamily: FONT, flex: 1, direction: isRTL ? 'rtl' : 'ltr' }}
          />
        </Box>
      </Box>

      <Divider sx={{ opacity: 0.06 }} />

      {/* Client list */}
      <Box
        sx={{
          maxHeight: 'calc(100vh - 240px)',
          overflowY: 'auto',
          py: 0.5,
          '&::-webkit-scrollbar': { width: 3 },
          '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(255,255,255,0.08)', borderRadius: 99 },
        }}
      >
        {isLoading
          ? [0, 1, 2, 3].map((i) => (
              <Box key={i} sx={{ display: 'flex', gap: 1.5, px: 2, py: 1.2 }}>
                <Skeleton variant="circular" width={32} height={32} sx={{ bgcolor: getLimeAlpha(isDark, 0.05), flexShrink: 0 }} />
                <Box sx={{ flex: 1 }}>
                  <Skeleton variant="text" width="70%" sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
                  <Skeleton variant="text" width="45%" sx={{ bgcolor: getLimeAlpha(isDark, 0.05) }} />
                </Box>
              </Box>
            ))
          : clients.length === 0
            ? <EmptyState compact title={t('common.empty.no_clients')} />
            : filtered.length === 0
              ? <EmptyState compact title={t('common.empty.no_results')} />
              : filtered.map((c) => {
              const name     = c.profile?.fullName || c.username || c.email || '—';
              const initials = name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
              const active   = selectedClient?._id === c._id;

              return (
                <Box
                  key={c._id}
                  onClick={() => onSelect(c)}
                  sx={{
                    display: 'flex', alignItems: 'center', gap: 1.5,
                    flexDirection: isRTL ? 'row-reverse' : 'row',
                    px: 2, py: 1.2, cursor: 'pointer',
                    bgcolor: active ? getLimeAlpha(isDark, 0.06) : 'transparent',
                    borderRight: active && !isRTL ? `3px solid ${accent}` : 'none',
                    borderLeft:  active && isRTL  ? `3px solid ${accent}` : 'none',
                    transition: 'background-color 0.15s',
                    '&:hover': { bgcolor: getLimeAlpha(isDark, active ? 0.06 : 0.03) },
                  }}
                >
                  <Avatar
                    sx={{
                      width: 32, height: 32, flexShrink: 0,
                      bgcolor: active ? `${accent}20` : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'),
                      color: active ? accent : 'text.secondary',
                      fontSize: '0.65rem', fontWeight: 800, fontFamily: FONT,
                      border: active ? `1.5px solid ${accent}` : '1.5px solid transparent',
                      transition: 'all 0.15s',
                    }}
                  >
                    {initials}
                  </Avatar>
                  <Box sx={{ flex: 1, minWidth: 0, textAlign: isRTL ? 'right' : 'left' }}>
                    <Typography sx={{ fontWeight: active ? 800 : 600, fontSize: '0.76rem', fontFamily: FONT, color: active ? accent : 'text.primary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {name}
                    </Typography>
                    <Typography sx={{ fontSize: '0.6rem', color: 'text.disabled', fontFamily: FONT }}>
                      {c.isRestricted ? t('coach.clients.status_inactive') : t('coach.clients.status_active')}
                    </Typography>
                  </Box>
                </Box>
              );
            })
        }
      </Box>
    </Box>
  );
}
