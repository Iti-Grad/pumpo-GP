import { Drawer, Box, Divider, List, ListItem, ListItemIcon, ListItemText, Typography, Button, IconButton } from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';
import { useThemeMode } from '../../context/ThemeContext';
import {
  Dashboard as DashboardIcon,
  FitnessCenter as FitnessCenterIcon,
  Restaurant as RestaurantIcon,
  ShowChart as ShowChartIcon,
  Analytics as AnalyticsIcon,
  HelpOutlineOutlined as HelpOutlineIcon,
  Logout as LogoutIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon
} from '@mui/icons-material';

const SIDEBAR_WIDTH = 240; // Slightly smaller for better fit on laptops

export default function Sidebar({ isOpen, onClose, isMobile }) {
  const { t, isRTL } = useLanguage();
  const { mode } = useThemeMode();

  const menuItems = [
    { text: t('sidebar.dashboard'), icon: <DashboardIcon />, active: true },
    { text: t('sidebar.workouts'), icon: <FitnessCenterIcon /> },
    { text: t('sidebar.nutrition'), icon: <RestaurantIcon /> },
    { text: t('sidebar.progress'), icon: <ShowChartIcon /> },
    { text: t('sidebar.analytics'), icon: <AnalyticsIcon /> },
  ];

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.paper' }}>
      {/* Logo Area */}
      <Box sx={{ p: { xs: 2, lg: 2.5 }, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h6" sx={{ color: 'primary.main', fontWeight: 900, fontStyle: 'italic', letterSpacing: 1, fontSize: '1.1rem' }}>
          PUMPO
        </Typography>
        {isMobile && (
          <IconButton onClick={onClose} size="small">
            {isRTL ? <ChevronRightIcon /> : <ChevronLeftIcon />}
          </IconButton>
        )}
      </Box>

      <Divider sx={{ mx: 2, opacity: 0.1 }} />

      {/* Navigation List */}
      <List sx={{ px: 1.5, py: 1.5, flex: 1 }}>
        {menuItems.map((item) => (
          <ListItem 
            button 
            key={item.text}
            sx={{
              borderRadius: 1.5,
              mb: 0.5,
              py: 1, // Slightly tighter vertical spacing
              backgroundColor: item.active ? 'primary.main' : 'transparent',
              color: item.active ? 'primary.contrastText' : 'text.primary',
              '&:hover': {
                backgroundColor: item.active ? 'primary.main' : 'action.hover',
              },
              transition: 'all 0.2s ease'
            }}
          >
            <ListItemIcon sx={{ color: 'inherit', minWidth: 36 }}>
              {item.icon}
            </ListItemIcon>
            <ListItemText 
              primary={item.text} 
              primaryTypographyProps={{ fontSize: 13, fontWeight: item.active ? 700 : 500, letterSpacing: 0.3 }}
              sx={{ textAlign: isRTL ? 'right' : 'left' }}
            />
          </ListItem>
        ))}
      </List>

      <Divider sx={{ mx: 2, opacity: 0.1 }} />

      {/* Bottom Actions */}
      <Box sx={{ p: 1.5 }}>
        <List sx={{ mb: 1 }}>
          <ListItem button sx={{ borderRadius: 1.5, color: 'text.secondary', mb: 0.2, py: 0.8 }}>
            <ListItemIcon sx={{ color: 'inherit', minWidth: 36 }}><HelpOutlineIcon sx={{ fontSize: 18 }} /></ListItemIcon>
            <ListItemText sx={{ textAlign: isRTL ? 'right' : 'left' }} primary={t('sidebar.support')} primaryTypographyProps={{ fontSize: 12 }} />
          </ListItem>
          <ListItem button sx={{ borderRadius: 1.5, color: 'error.main', py: 0.8 }}>
            <ListItemIcon sx={{ color: 'inherit', minWidth: 36 }}><LogoutIcon sx={{ fontSize: 18 }} /></ListItemIcon>
            <ListItemText sx={{ textAlign: isRTL ? 'right' : 'left' }} primary={t('sidebar.logout')} primaryTypographyProps={{ fontSize: 12 }} />
          </ListItem>
        </List>

        <Button 
          fullWidth 
          variant="contained" 
          color="primary"
          sx={{ 
            py: 1.2, 
            fontWeight: 700,
            borderRadius: 1.5,
            fontSize: '0.8rem',
            boxShadow: 'none',
            '&:hover': { boxShadow: 'none', bgcolor: 'primary.dark' }
          }}
        >
          {t('sidebar.start_session')}
        </Button>
      </Box>
    </Box>
  );

  return (
    <Box
      component="nav"
      sx={{ width: { md: SIDEBAR_WIDTH }, flexShrink: { md: 0 } }}
    >
      <Drawer
        variant="temporary"
        anchor={isRTL ? 'right' : 'left'}
        open={isOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: SIDEBAR_WIDTH, border: 'none' },
        }}
      >
        {drawerContent}
      </Drawer>

      <Drawer
        variant="permanent"
        anchor={isRTL ? 'right' : 'left'}
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': { 
            boxSizing: 'border-box', 
            width: SIDEBAR_WIDTH, 
            borderRight: isRTL ? 'none' : '1px solid',
            borderLeft: isRTL ? '1px solid' : 'none',
            borderColor: 'divider'
          },
        }}
        open
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
}