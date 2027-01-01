import { Box, Typography } from '@mui/material';

export default function SectionTitle({ label, title }) {
  return (
    <Box sx={{ textAlign: 'center', mb: 6 }}>
      <Typography sx={{ color: 'primary.main', fontWeight: 900, letterSpacing: 2, fontSize: '0.8rem', mb: 1.5 }}>{label}</Typography>
      <Typography component="h2" sx={{ color: 'white', fontWeight: 900, fontSize: { xs: '1.9rem', md: '3rem' }, lineHeight: 1.15 }}>{title}</Typography>
    </Box>
  );
}
