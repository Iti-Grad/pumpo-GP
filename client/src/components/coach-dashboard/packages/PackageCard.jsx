import { Box, Button, Chip, Typography } from '@mui/material';
import { Edit as EditIcon } from '@mui/icons-material';
import { getLimeAlpha, getGlowStripe, FONT } from '../../../theme/glowStripe';

export default function PackageCard({ pkg, accent, isDark, onEdit, t }) {
  return (
    <Box
      sx={{
        ...getGlowStripe(isDark),
        border: '1px solid', borderColor: 'divider', borderRadius: 3,
        bgcolor: 'background.paper', p: 2.5,
        display: 'flex', flexDirection: 'column', gap: 1.5,
        '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
        transition: 'border-color 0.3s',
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.05rem', letterSpacing: 0.5 }}>
          {pkg.title}
        </Typography>
        <Chip
          label={pkg.isActive ? t('coach.packages.status_active') : t('coach.packages.status_inactive')}
          size="small"
          sx={{
            fontFamily: FONT, fontWeight: 800, fontSize: '0.6rem', letterSpacing: 1,
            bgcolor: pkg.isActive ? `${accent}18` : 'action.disabledBackground',
            color: pkg.isActive ? accent : 'text.disabled',
            border: '1px solid', borderColor: pkg.isActive ? `${accent}30` : 'divider',
          }}
        />
      </Box>

      {pkg.description && (
        <Typography sx={{ fontFamily: FONT, fontSize: '0.8rem', color: 'text.secondary', lineHeight: 1.6 }}>
          {pkg.description}
        </Typography>
      )}

      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.5, mt: 0.5 }}>
        <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.6rem', color: accent }}>
          ${Number(pkg.price).toFixed(2)}
        </Typography>
        <Typography sx={{ fontFamily: FONT, fontSize: '0.75rem', color: 'text.disabled' }}>
          / {pkg.durationDays} {t('coach.packages.days')}
        </Typography>
      </Box>

      <Button
        startIcon={<EditIcon sx={{ fontSize: '0.9rem !important' }} />}
        onClick={() => onEdit(pkg)}
        size="small"
        sx={{
          alignSelf: 'flex-start', mt: 1,
          fontFamily: FONT, fontWeight: 700, fontSize: '0.68rem', letterSpacing: 1.5,
          color: accent, border: '1px solid', borderColor: getLimeAlpha(isDark, 0.2),
          borderRadius: 1.5, px: 1.5,
          '&:hover': { borderColor: accent, bgcolor: getLimeAlpha(isDark, 0.05) },
        }}
      >
        {t('coach.packages.edit')}
      </Button>
    </Box>
  );
}
