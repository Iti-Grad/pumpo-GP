import { Box, Chip } from '@mui/material';
import { PAYMENT_STATUS } from './paymentStatus';

const FILTERS = ['all', ...Object.keys(PAYMENT_STATUS)];

export default function PaymentsFilterChips({ activeFilter, onFilterChange, accent, t }) {
  return (
    <Box sx={{ display: 'flex', gap: 1, mb: 3, flexWrap: 'wrap', justifyContent: 'flex-start' }}>
      {FILTERS.map((f) => {
        const meta = PAYMENT_STATUS[f];
        const isActive = activeFilter === f;
        return (
          <Chip
            key={f}
            label={f === 'all' ? t('payments.filter_all') : t(`payments.status_${f}`)}
            icon={f !== 'all' ? meta.icon : undefined}
            onClick={() => onFilterChange(f)}
            size="small"
            sx={{
              fontWeight: 800, fontSize: '0.65rem', letterSpacing: 1,
              textTransform: 'uppercase', height: 26, borderRadius: 1.5,
              bgcolor: isActive ? (meta ? `${meta.color}20` : `${accent}20`) : 'transparent',
              color:   isActive ? (meta ? meta.color    : accent)           : 'text.disabled',
              border: '1px solid',
              borderColor: isActive ? (meta ? `${meta.color}50` : `${accent}50`) : 'divider',
              cursor: 'pointer', transition: 'all 0.15s',
              '& .MuiChip-icon': { color: 'inherit' },
              '&:hover': { borderColor: meta ? meta.color : accent, color: meta ? meta.color : accent },
            }}
          />
        );
      })}
    </Box>
  );
}
