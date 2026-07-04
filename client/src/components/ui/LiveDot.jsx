import { Box, Typography } from '@mui/material';
import { getAccentColor, FONT } from '../../theme/glowStripe';

const LiveDot = ({ isDark }) => {
  const accent = getAccentColor(isDark);
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Box sx={{
        width: 7, height: 7, borderRadius: '50%',
        bgcolor: accent, boxShadow: `0 0 8px ${accent}`,
        animation: 'pulse 2s infinite',
        '@keyframes pulse': { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.4 } },
      }} />
      <Typography variant="caption" sx={{ fontWeight: 800, fontSize: '0.62rem', letterSpacing: 2, color: accent, fontFamily: FONT, textTransform: 'uppercase' }}>
        Live
      </Typography>
    </Box>
  );
};

export default LiveDot;
