import { Box, Typography } from '@mui/material';

export default function Logo() {
  return (
    <Box sx={{ px: 2, pb: 2 }}>
      <Typography
        variant="h6"
        sx={{ fontWeight: 700, letterSpacing: '2px', color: 'text.primary' }}
      >
        PUMPO
      </Typography>
      <Typography
        variant="caption"
        sx={{ color: 'text.secondary', letterSpacing: '3px' }}
      >
        ELITE PERFORMANCE
      </Typography>
    </Box>
  );
}