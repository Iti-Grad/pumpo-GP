import { Box, Typography } from '@mui/material';

export default function NavItem({ icon, label, active }) {
  return (
    <Box
      component="a"
      href="#"
      sx={{
        display: 'flex', 
        alignItems: 'center', 
        gap: 1.5,
        px: 2.5, 
        py: 1.2, 
        textDecoration: 'none',
        fontSize: '13px',
        color: active ? 'primary.contrastText' : 'text.secondary',
        backgroundColor: active ? 'primary.main' : 'transparent',
        fontWeight: active ? 700 : 500,
        transition: 'all 0.2s',
        borderRadius: 2,
        mx: 1,
        mb: 0.5,
        '&:hover': {
          color: active ? 'primary.contrastText' : 'text.primary',
          backgroundColor: active ? 'primary.main' : 'action.hover',
        },
      }}
    >
      <Box component="span" sx={{ fontSize: '18px', width: 24, display: 'flex', justifyContent: 'center' }}>
        {icon}
      </Box>
      <Typography 
        variant="caption" 
        sx={{ 
          letterSpacing: '1px', 
          fontWeight: 'inherit',
          textTransform: 'uppercase',
          fontSize: '11px'
        }}
      >
        {label}
      </Typography>
    </Box>
  );
}