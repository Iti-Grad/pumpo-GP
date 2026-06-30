import { Box, Skeleton, Typography } from '@mui/material';
import { getLimeAlpha, getGlowStripe } from '../../../theme/glowStripe';

const FONT = '"Barlow Condensed", "Oswald", "Cairo", sans-serif';

const SummaryCard = ({ icon, label, value, color, isDark }) => (
  <Box
    sx={{
      ...getGlowStripe(isDark),
      p: 2.5, borderRadius: 3, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper',
      display: 'flex', alignItems: 'center', gap: 2,
      transition: 'border-color 0.25s',
      '&:hover': { borderColor: `${color}40` },
    }}
  >
    <Box sx={{ width: 42, height: 42, borderRadius: 2, bgcolor: `${color}18`, border: `1px solid ${color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', color, flexShrink: 0 }}>
      {icon}
    </Box>
    <Box>
      <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.disabled', letterSpacing: 1.5, fontSize: '0.58rem', fontFamily: FONT, textTransform: 'uppercase', display: 'block' }}>
        {label}
      </Typography>
      <Typography variant="h4" sx={{ fontWeight: 900, fontFamily: FONT, lineHeight: 1, letterSpacing: -1 }}>
        {value}
      </Typography>
    </Box>
  </Box>
);

export default function PaymentsSummaryCards({ cards, isLoading, isDark }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 2.5, mb: 4 }}>
      {isLoading
        ? [0, 1, 2, 3].map((i) => (
            <Skeleton key={i} variant="rounded" height={88} sx={{ borderRadius: 3, bgcolor: getLimeAlpha(isDark, 0.05) }} />
          ))
        : cards.map((c) => <SummaryCard key={c.label} {...c} isDark={isDark} />)
      }
    </Box>
  );
}
