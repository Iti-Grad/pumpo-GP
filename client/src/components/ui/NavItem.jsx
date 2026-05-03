import { Box, Typography } from '@mui/material';

export default function NavItem({ icon, label, active }) {
  return (
    <Box
      component="a"
      href="#"
      sx={{
        display: 'flex', alignItems: 'center', gap: 1.5,
        px: 2.5, py: 1.5, textDecoration: 'none',
        letterSpacing: '2px', fontSize: '12px',
        color: active ? '#111' : 'text.secondary',
        backgroundColor: active ? 'primary.main' : 'transparent',
        fontWeight: active ? 700 : 400,
        transition: 'all 0.2s',
        '&:hover': {
          color: active ? '#111' : 'text.primary',
          backgroundColor: active ? 'primary.main' : '#222',
        },
      }}
    >
      <Box component="span" sx={{ fontSize: '15px', width: 20, textAlign: 'center' }}>{icon}</Box>
      <Typography variant="caption" sx={{ letterSpacing: '2px', fontWeight: 'inherit' }}>{label}</Typography>
    </Box>
  );
}