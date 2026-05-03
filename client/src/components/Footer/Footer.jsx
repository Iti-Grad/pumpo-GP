import { Box, Typography } from '@mui/material';

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        px: 3, py: 2,
        backgroundColor: 'background.paper',
        borderTop: '1px solid #222',
        width: '100%',
      }}
    >
      <Typography sx={{ color: 'primary.main', fontWeight: 700, letterSpacing: '2px', fontSize: 14 }}>
        PUMPO
      </Typography>
      <Typography sx={{ color: 'text.secondary', fontSize: 11, letterSpacing: '2px' }}>
        © 2026 ELITE PERFORMANCE
      </Typography>
      <Box sx={{ display: 'flex', gap: 2.5 }}>
        {['PRIVACY', 'TERMS', 'CONTACT'].map((link) => (
          <Typography key={link} component="a" href="#" sx={{ color: 'text.secondary', fontSize: 11, letterSpacing: '2px', textDecoration: 'none', '&:hover': { color: '#fff' } }}>
            {link}
          </Typography>
        ))}
      </Box>
    </Box>
  );
}