import React from 'react';
import { Drawer, Box, Divider, List, ListItem, ListItemIcon, ListItemText, Typography, Button, IconButton, Avatar } from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';
import { useThemeMode } from '../../context/ThemeContext';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  FitnessCenter as FitnessCenterIcon,
  Restaurant as RestaurantIcon,
  ShowChart as ShowChartIcon,
  Analytics as AnalyticsIcon,
  HelpOutlineOutlined as HelpOutlineIcon,
  Logout as LogoutIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  FactCheck as CheckInIcon
} from '@mui/icons-material';

const SIDEBAR_WIDTH = 240;

export default function Sidebar({ isOpen, onClose, isMobile, role = 'customer' }) {
  const { t, isRTL } = useLanguage();
  const { mode } = useThemeMode();
  const location = useLocation();

  const athleteItems = [
    { text: t('sidebar.dashboard'), icon: <DashboardIcon />, path: '/dashboard' },
    { text: t('sidebar.workouts'), icon: <FitnessCenterIcon />, path: '/workouts' },
    { text: t('sidebar.nutrition'), icon: <RestaurantIcon />, path: '/nutrition' },
    { text: t('sidebar.progress'), icon: <ShowChartIcon />, path: '/progress' },
    { text: t('sidebar.analytics'), icon: <AnalyticsIcon />, path: '/analytics' },
    { text: t('sidebar.community'), icon: <ChatBubbleOutlineIcon />, path: '/coach/dashboard/community' },

  ];

  const coachItems = [
    { text: t('sidebar.overview'), icon: <DashboardIcon />, path: '/coach/dashboard/overview' },
    { text: t('sidebar.clients'), icon: <PeopleIcon />, path: '/coach/dashboard/clients' },
    { text: t('sidebar.workouts'), icon: <FitnessCenterIcon />, path: '/coach/dashboard/workouts' },
    { text: t('sidebar.nutrition'), icon: <RestaurantIcon />, path: '/coach/dashboard/nutrition' },
    { text: t('sidebar.checkins'), icon: <CheckInIcon />, path: '/coach/dashboard/check-ins' },
    { text: t('sidebar.community'), icon: <ChatBubbleOutlineIcon />, path: '/coach/dashboard/community' },
  ];

  const menuItems = role === 'coach' ? coachItems : athleteItems;

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.paper' }}>
      <Box sx={{ p: { xs: 1.5, lg: 2 }, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h6" sx={{ color: 'primary.main', fontWeight: 900, fontStyle: 'italic', letterSpacing: 1, fontSize: '0.8rem' }}>
          PUMPO
        </Typography>
        {isMobile && (
          <IconButton onClick={onClose} size="small">
            {isRTL ? <ChevronRightIcon /> : <ChevronLeftIcon />}
          </IconButton>
        )}
      </Box>

      <Divider sx={{ mx: 2, opacity: 0.1 }} />

      <Box sx={{ px: 2, py: 1 }}>
        <Typography variant="caption" sx={{ fontWeight: 700, opacity: 0.5, letterSpacing: 1 }}>
          {t('sidebar.performance_analytics')}
        </Typography>
      </Box>

      {/* Navigation List */}
      <List sx={{ px: 1.5, py: 0.5, flex: 1 }}>
        {menuItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <ListItem
              button
              component={NavLink}
              to={item.path}
              key={item.text}
              onClick={isMobile ? onClose : undefined}
              sx={{
                borderRadius: 1.5,
                mb: 0.5,
                py: 1, // Slightly tighter vertical spacing
                backgroundColor: item.active ? 'primary.main' : 'transparent',
                color: item.active ? 'primary.contrastText' : 'text.primary',
                '&:hover': {
                  backgroundColor: item.active ? 'primary.main' : 'action.hover',
                  borderLeft: !active && !isRTL ? '5px solid' : 'none',
                  borderRight: !active && isRTL ? '5px solid' : 'none',
                  borderColor: 'primary.main',
                },
                borderLeft: active && !isRTL ? '5px solid' : 'none',
                borderRight: active && isRTL ? '5px solid' : 'none',
                borderColor: 'primary.main',
                transition: 'all 0.2s ease'


              }}
            >
              <ListItemIcon sx={{ color: 'inherit', minWidth: 36 }}>
                {React.cloneElement(item.icon, { fontSize: 'small' })}
              </ListItemIcon>
              <ListItemText
                primary={item.text}
                primaryTypographyProps={{ fontSize: 13, fontWeight: active ? 700 : 500, letterSpacing: 0.3 }}
                sx={{ textAlign: isRTL ? 'right' : 'left' }}
              />
            </ListItem>
          );
        })}
      </List>

      <Divider sx={{ mx: 2, opacity: 0.1 }} />

      {/* Bottom Actions */}
      <Box sx={{ p: 1.5 }}>
        <List sx={{ mb: 1 }}>
          <ListItem
            component={NavLink}
            to="/settings"
            sx={{ borderRadius: 1.5, color: 'text.secondary', mb: 0.2, py: 0.8, textDecoration: 'none' }}
          >
            <ListItemIcon sx={{ color: 'inherit', minWidth: 36 }}><HelpOutlineIcon sx={{ fontSize: 18 }} /></ListItemIcon>
            <ListItemText sx={{ textAlign: isRTL ? 'right' : 'left' }} primary={t('sidebar.support') || 'Help Center'} primaryTypographyProps={{ fontSize: 12 }} />
          </ListItem>
        </List>

        <Box sx={{ p: 1, display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar src="https://i.pravatar.cc/150?u=coach" sx={{ width: 32, height: 32 }} />
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', lineHeight: 1 }}>Alex Rivera</Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: 10 }}>Head Coach</Typography>
          </Box>
        </Box>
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