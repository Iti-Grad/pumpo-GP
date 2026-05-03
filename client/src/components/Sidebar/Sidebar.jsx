import { Drawer, Box, Divider, Button } from '@mui/material';
import Logo from '../ui/Logo';
import NavItem from '../ui/NavItem';

const SIDEBAR_WIDTH = 210;

const NAV_ITEMS = [
  { icon: '⊞', label: 'DASHBOARD', active: true },
  { icon: '✦', label: 'WORKOUTS' },
  { icon: '⚑', label: 'NUTRITION' },
  { icon: '↗', label: 'PROGRESS' },
  { icon: '▦', label: 'ANALYTICS' },
];

export default function Sidebar() {
  return (
    <Drawer
      variant="permanent"
      sx={{
        width: SIDEBAR_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: SIDEBAR_WIDTH,
          backgroundColor: 'background.paper',
          borderRight: '1px solid #222',
          display: 'flex',
          flexDirection: 'column',
          
        },
      }}
    >
      <Box sx={{ pt: 2.5, pb: 1 }}>
        <Logo />
      </Box>

      <Divider sx={{ borderColor: '#222' }} />

      <Box sx={{ flex: 1, py: 2 }}>
        {NAV_ITEMS.map((item) => (
          <NavItem key={item.label} {...item} />
        ))}
      </Box>

      <Divider sx={{ borderColor: '#222' }} />

      <Box sx={{ py: 2 }}>
        <NavItem icon="?" label="SUPPORT" />
        <NavItem icon="→" label="LOGOUT" />
        <Button
          variant="contained"
          color="primary"
          fullWidth
          sx={{
            mx: 'auto',
            mt: 1.5,
            display: 'block',
            width: 'calc(100% - 30px)',
            mx: '15px',
            color: '#111',
            borderRadius: 0,
            py: 1.5,
          }}
        >
          START SESSION
        </Button>
      </Box>
    </Drawer>
  );
}