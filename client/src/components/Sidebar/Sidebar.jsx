import { Drawer, Box, Divider, Button } from '@mui/material';
import { useTranslation } from 'react-i18next';
import Logo from '../ui/Logo';
import NavItem from '../ui/NavItem';

const SIDEBAR_WIDTH = 210;

export default function Sidebar() {
  const { t,isRTL } = useTranslation();

  const NAV_ITEMS = [
    { icon: '⊞', label: t('sidebar.dashboard'), active: true },
    { icon: '✦', label: t('sidebar.workouts') },
    { icon: '⚑', label: t('sidebar.nutrition') },
    { icon: '↗', label: t('sidebar.progress') },
    { icon: '▦', label: t('sidebar.analytics') },
  ];

  return (
    <Drawer
      variant="permanent"
      anchor={isRTL ? 'right' : 'left'}
      key={isRTL ? 'rtl' : 'ltr'}
      sx={{
        width: SIDEBAR_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: SIDEBAR_WIDTH,
          backgroundColor: 'background.paper',
          borderRight: isRTL ? 'none' : '1px solid #222',
          borderLeft: isRTL ? '1px solid #222' : 'none',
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
        <NavItem icon="?" label={t('sidebar.support')} />
        <NavItem icon="→" label={t('sidebar.logout')} />
        <Button
          variant="contained"
          color="primary"
          fullWidth
          sx={{
            mx: 'auto',
            mt: 1.5,
            display: 'block',
            width: 'calc(100% - 30px)',
            sx: '15px',
            color: '#111',
            borderRadius: 0,
            py: 1.5,
          }}
        >
          {t('sidebar.start_session')}
        </Button>
      </Box>
    </Drawer>
  );
}