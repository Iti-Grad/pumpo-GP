import { Box, Typography, Avatar, Chip, Select, MenuItem, FormControl } from '@mui/material';
import { KeyboardArrowDown as ArrowDownIcon } from '@mui/icons-material';
import { getLimeAlpha } from '../../../theme/glowStripe';
import { useLanguage } from '../../../context/LanguageContext';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const ClientSelector = ({ clients, isLoading = false, clientId, activeClient, latestCheckIn, onClientChange, isDark, accent }) => {
  const { t } = useLanguage();
  return (
  <Box>
    <Typography
      variant="caption"
      sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 2.5, fontSize: '0.62rem', fontFamily: FONT, textTransform: 'uppercase', display: 'block', mb: 1 }}
    >
      Check-in Review
    </Typography>

    {/* Dropdown */}
    <FormControl size="small" sx={{ mb: 1.5, minWidth: 240 }}>
      <Select
        value={clientId || ''}
        onChange={onClientChange}
        displayEmpty
        IconComponent={ArrowDownIcon}
        sx={{
          fontFamily: FONT, fontWeight: 800, fontSize: '1.1rem', letterSpacing: 0.5,
          color: 'text.primary', bgcolor: 'transparent',
          '& .MuiOutlinedInput-notchedOutline': { borderColor: getLimeAlpha(isDark, 0.15) },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: accent },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: accent, boxShadow: `0 0 0 2px ${getLimeAlpha(isDark, 0.1)}` },
          '& .MuiSvgIcon-root': { color: accent, fontSize: 18 },
        }}
      >
        {clients.length === 0 && (
          <MenuItem value="" disabled sx={{ fontFamily: FONT, fontSize: '0.85rem' }}>
            {isLoading ? t('common.loading') : t('common.empty.no_clients')}
          </MenuItem>
        )}
        {clients.map((c) => (
          <MenuItem key={c._id} value={c._id} sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.85rem', gap: 1 }}>
            <Avatar sx={{ width: 20, height: 20, fontSize: '0.55rem', fontWeight: 900, bgcolor: getLimeAlpha(isDark, 0.15), color: accent, display: 'inline-flex', mr: 1 }}>
              {(c.profile?.fullName || c.username || '?').charAt(0).toUpperCase()}
            </Avatar>
            {c.profile?.fullName || c.username}
            {c.isRestricted && (
              <Chip label="Inactive" size="small" sx={{ ml: 1, height: 16, fontSize: '0.55rem', bgcolor: 'rgba(255,255,255,0.06)', color: 'text.disabled' }} />
            )}
          </MenuItem>
        ))}
      </Select>
    </FormControl>

    {/* Client meta row */}
    {activeClient && (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
        <Chip
          label={!activeClient.isRestricted ? 'ACTIVE' : 'INACTIVE'}
          size="small"
          sx={{
            height: 18, fontSize: '0.58rem', fontWeight: 800, fontFamily: FONT, letterSpacing: 1, borderRadius: 1,
            bgcolor: !activeClient.isRestricted ? getLimeAlpha(isDark, 0.1) : 'rgba(255,255,255,0.05)',
            color: !activeClient.isRestricted ? accent : 'text.disabled',
          }}
        />
        {activeClient.email && (
          <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, fontSize: '0.65rem' }}>
            {activeClient.email}
          </Typography>
        )}
        {latestCheckIn?.createdAt && (
          <Typography variant="caption" sx={{ color: 'text.disabled', fontFamily: FONT, fontSize: '0.65rem' }}>
            Last check-in: {new Date(latestCheckIn.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </Typography>
        )}
      </Box>
    )}
  </Box>
  );
};

export default ClientSelector;
