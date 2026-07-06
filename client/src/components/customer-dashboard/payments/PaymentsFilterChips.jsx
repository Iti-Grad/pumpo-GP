import { Box, Chip } from '@mui/material';
import {
  CheckCircleOutlined as CompletedIcon,
  HourglassEmpty as PendingIcon,
  CancelOutlined as FailedIcon,
} from '@mui/icons-material';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const STATUS_META = {
  completed: { labelKey: 'customer.payments.status_completed', color: '#22c55e', icon: <CompletedIcon sx={{ fontSize: 12 }} /> },
  pending:   { labelKey: 'customer.payments.status_pending',   color: '#f59e0b', icon: <PendingIcon   sx={{ fontSize: 12 }} /> },
  failed:    { labelKey: 'customer.payments.status_failed',    color: '#ef4444', icon: <FailedIcon    sx={{ fontSize: 12 }} /> },
};

const FILTERS = ['all', 'completed', 'pending', 'failed'];

export default function PaymentsFilterChips({ activeFilter, onFilterChange, accent, t }) {
  return (
    <Box sx={{ display: 'flex', gap: 1, mb: 3, flexWrap: 'wrap', justifyContent: 'flex-start' }}>
      {FILTERS.map((f) => {
        const meta = STATUS_META[f];
        const isActive = activeFilter === f;
        return (
          <Chip
            key={f}
            label={f === 'all' ? t('customer.payments.filter_all') : t(meta.labelKey)}
            icon={f !== 'all' ? meta.icon : undefined}
            onClick={() => onFilterChange(f)}
            size="small"
            sx={{
              fontFamily: FONT, fontWeight: 800, fontSize: '0.65rem', letterSpacing: 1,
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
