import { AppBar, Toolbar, Box, Typography, IconButton } from '@mui/material';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import SettingsIcon from '@mui/icons-material/Settings';

export default function Navbar() {
  return (
    <AppBar
      position="sticky"
      sx={{
        backgroundColor: 'background.paper',
        borderBottom: '1px solid #222',
        boxShadow: 'none',
        width: '100%',
        margin: 0,
        padding: 0,
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', width: '100%', px: 2, margin: 0 }}>
        <Box>
          <Typography component="span" sx={{ color: 'text.secondary', fontSize: 13, letterSpacing: '2px' }}>
            DASHBOARD
          </Typography>
          <Typography component="span" sx={{ color: 'text.secondary', mx: 0.5 }}>/</Typography>
          <Typography component="span" sx={{ color: 'primary.main', fontSize: 13, fontWeight: 700, letterSpacing: '2px' }}>
            PERFORMANCE_VIEW
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton sx={{ color: 'text.secondary' }}>
            <NotificationsNoneIcon fontSize="small" />
          </IconButton>
          <IconButton sx={{ color: 'text.secondary' }}>
            <SettingsIcon fontSize="small" />
          </IconButton>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, border: '1px solid #333', borderRadius: 1, px: 1.5, py: 0.5 }}>
            <Box sx={{ width: 26, height: 26, borderRadius: '50%', backgroundColor: 'secondary.main', color: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12 }}>
              E
            </Box>
            <Typography sx={{ fontSize: 12, letterSpacing: '1px' }}>ELITE_01</Typography>
          </Box>
        </Box>
      </Toolbar>
    </AppBar>
  );
}