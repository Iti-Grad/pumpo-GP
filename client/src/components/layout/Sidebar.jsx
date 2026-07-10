import {
  Drawer,
  Box,
  Divider,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  IconButton,
  Avatar,
} from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';
import { useThemeMode } from '../../context/ThemeContext';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import PersonIcon from '@mui/icons-material/Person';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  FitnessCenter as FitnessCenterIcon,
  Restaurant as RestaurantIcon,
  ShowChart as ShowChartIcon,
  Analytics as AnalyticsIcon,
  HelpOutlineOutlined as HelpOutlineIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  FactCheck as CheckInIcon,
  Assessment as ReportsIcon,
  Payments as PaymentsIcon,
  ListAlt as LogsIcon,
  Sell as PackagesIcon,
  AutoAwesome as AiIcon,
} from '@mui/icons-material';
import { useUser } from '../../store/auth/authSelectors';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';


const SIDEBAR_WIDTH = 240;

export default function Sidebar({ isOpen, onClose, isMobile, role = 'customer' }) {
  const { t, isRTL } = useLanguage();
  const { mode } = useThemeMode();
  const location = useLocation();
  const user = useUser();
  const navigate = useNavigate();

  const athleteItems = [
    { text: t('sidebar.overview'), icon: <DashboardIcon />, path: '/dashboard/overview' },
    { text: t('sidebar.profile'), icon: <PersonIcon />, path: '/dashboard/profile' },
    { text: t('sidebar.workouts'), icon: <FitnessCenterIcon />, path: '/dashboard/workouts' },
    { text: t('sidebar.nutrition'), icon: <RestaurantIcon />, path: '/dashboard/nutrition' },
    { text: t('sidebar.checkins'), icon: <CheckInIcon />, path: '/dashboard/checkin' },
    // { text: t('sidebar.progress'), icon: <ShowChartIcon />, path: '/dashboard/progress' },
    // { text: t('sidebar.analytics'), icon: <AnalyticsIcon />, path: '/dashboard/analytics' },
    { text: t('sidebar.payments'), icon: <PaymentsIcon />, path: '/dashboard/payments' },
    { text: t('sidebar.community'), icon: <ChatBubbleOutlineIcon />, path: '/community' },

  ];

  const coachItems = [
    { text: t('sidebar.overview'),    icon: <DashboardIcon />, path: '/coach/dashboard/overview' },
    { text: t('sidebar.my_profile'),  icon: <PersonIcon />,    path: '/coach/dashboard/profile' },
    { text: t('sidebar.clients'),     icon: <PeopleIcon />,    path: '/coach/dashboard/clients' },
    { text: t('sidebar.workouts'), icon: <FitnessCenterIcon />, path: '/coach/dashboard/workouts' },
    { text: t('sidebar.nutrition'), icon: <RestaurantIcon />, path: '/coach/dashboard/nutrition' },
    { text: t('sidebar.checkins'), icon: <CheckInIcon />, path: '/coach/dashboard/check-ins' },
    { text: t('sidebar.payments'), icon: <PaymentsIcon />, path: '/coach/dashboard/payments' },
    { text: t('sidebar.packages'), icon: <PackagesIcon />, path: '/coach/dashboard/packages' },
    { text: t('sidebar.logs'),    icon: <LogsIcon />,     path: '/coach/dashboard/logs' },
    { text: t('sidebar.reports'), icon: <ReportsIcon />, path: '/coach/dashboard/reports' },
    { text: t('sidebar.analysis'), icon: <AiIcon />, path: '/coach/dashboard/analysis' },
    { text: t('sidebar.community'), icon: <ChatBubbleOutlineIcon />, path: '/community' },
  ];

  const menuItems = role === 'coach' ? coachItems : athleteItems;

  const drawerContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.paper',
        backgroundImage:
          mode === 'dark'
            ? 'repeating-linear-gradient(0deg, rgba(255,255,255,0.01) 0px, rgba(255,255,255,0.01) 1px, transparent 1px, transparent 4px)'
            : 'none',
      }}
    >
      {/* ─── Logo ─── */}
      <Box
        sx={{
          px: 3,
          py: 2.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Typography
          variant="h6"
          sx={{
            color: 'primary.main',
            fontWeight: 900,
            fontStyle: 'italic',
            letterSpacing: 2,
            fontSize: '1.25rem',
            fontFamily: '"Barlow Condensed", "Oswald", "Cairo", sans-serif',
            textShadow: '0 0 20px rgba(198,241,53,0.35)',
            cursor: 'pointer',
            userSelect: 'none',
          }}
          onClick={() => navigate('/landing')}
        >
          PUMPO
        </Typography>

        {isMobile && (
          <IconButton onClick={onClose} size="small" sx={{ color: 'text.secondary' }}>
            {isRTL ? <ChevronRightIcon /> : <ChevronLeftIcon />}
          </IconButton>
        )}
      </Box>

      {/* ─── Section Label ─── */}
      <Box sx={{ px: 3, pt: 2.5, pb: 1 }}>
        <Typography
          variant="caption"
          sx={{
            fontWeight: 800,
            color: 'text.disabled',
            letterSpacing: 2.5,
            fontSize: '0.65rem',
            fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
          }}
        >
          {t('sidebar.performance_analytics')}
        </Typography>
      </Box>

      {/* ─── Nav Items ─── */}
      <List sx={{ px: 1.5, py: 0.5, flex: 1, disablePadding: true }}>
        {menuItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <ListItem key={item.text} disablePadding>
              <ListItemButton
                component={NavLink}
                to={item.path}
                onClick={isMobile ? onClose : undefined}
                sx={{
                  borderRadius: 1,
                  mb: 0.5,
                  py: 1.1,
                  px: 1.5,
                  position: 'relative',
                  overflow: 'hidden',
                  textDecoration: 'none',
                  color: active ? 'primary.main' : 'text.secondary',
                  bgcolor: active ? 'rgba(198,241,53,0.06)' : 'transparent',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    [isRTL ? 'right' : 'left']: 0,
                    top: '20%',
                    height: '60%',
                    width: active ? '3px' : '0px',
                    bgcolor: 'primary.main',
                    borderRadius: '0 2px 2px 0',
                    transition: 'width 0.2s ease',
                    boxShadow: '0 0 8px rgba(198,241,53,0.6)',
                  },
                  '&:hover': {
                    bgcolor: 'rgba(198,241,53,0.04)',
                    color: active ? 'primary.main' : 'text.primary',
                    '&::before': { width: '3px' },
                  },
                  transition: 'all 0.2s ease',
                }}
              >
                <ListItemIcon sx={{ color: 'inherit', minWidth: 34, '& svg': { fontSize: '1.1rem' } }}>
                  {item.icon}
                </ListItemIcon>

                <ListItemText
                  primary={item.text}
                  slotProps={{
                    primary: {
                      sx: {
                        fontSize: '0.72rem',
                        fontWeight: active ? 800 : 600,
                        letterSpacing: isRTL ? 0 : 1.5,
                        fontFamily: '"Barlow Condensed", "Oswald", "Cairo", sans-serif',
                        textTransform: 'uppercase',
                        textAlign: isRTL ? 'right' : 'left',
                      }
                    }
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Divider sx={{ mx: 2, opacity: 0.08 }} />

      {/* ─── Help / Support ─── */}
      <Box sx={{ px: 1.5, py: 1 }}>
        <ListItem disablePadding>
          <ListItemButton
            component={NavLink}
            to={role === 'coach' ? '/coach/dashboard/support' : '/dashboard/support'}
            sx={{
              borderRadius: 1,
              color: 'text.disabled',
              py: 0.8,
              textDecoration: 'none',
              '&:hover': { color: 'primary.main', bgcolor: 'rgba(198,241,53,0.04)' },
              transition: 'all 0.2s',
            }}
          >
            <ListItemIcon sx={{ color: 'inherit', minWidth: 34 }}>
              <HelpOutlineIcon sx={{ fontSize: '1rem' }} />
            </ListItemIcon>
            <ListItemText
              primary={t('sidebar.support') || 'Help Center'}
              slotProps={{
                primary: {
                  sx: {
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    letterSpacing: isRTL ? 0 : 1,
                    fontFamily: '"Barlow Condensed", "Oswald", "Cairo", sans-serif',
                    textTransform: 'uppercase',
                    textAlign: isRTL ? 'right' : 'left',
                  }
                }
              }}
            />
          </ListItemButton>
        </ListItem>
      </Box>

      {/* ─── User Profile Footer ─── */}
      <Box
        sx={{
          mx: 1.5,
          mb: 1.5,
          p: 1.5,
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'rgba(198,241,53,0.1)',
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          bgcolor: 'rgba(198,241,53,0.03)',
          transition: 'border-color 0.3s',
          '&:hover': { borderColor: 'rgba(198,241,53,0.25)' },
        }}
      >
        <Avatar
          src={user?.profile?.avatar || user?.avatar || undefined}
          sx={{
            width: 34,
            height: 34,
            border: '1.5px solid',
            borderColor: 'primary.main',
            boxShadow: '0 0 8px rgba(198,241,53,0.3)',
            bgcolor: 'rgba(198,241,53,0.12)',
            color: 'primary.main',
            fontWeight: 800,
            fontSize: '0.8rem',
            fontFamily: '"Barlow Condensed", sans-serif',
          }}
        >
          {(user?.profile?.fullName || user?.fullName || user?.username)?.charAt(0).toUpperCase() || 'U'}
        </Avatar>
        <Box>
          <Typography
            variant="caption"
            sx={{
              fontWeight: 800,
              display: 'block',
              lineHeight: 1.2,
              color: 'text.primary',
              fontFamily: '"Barlow Condensed", "Oswald", "Cairo", sans-serif',
              letterSpacing: 0.5,
            }}
          >
            {user?.profile?.fullName || user?.fullName || user?.username || 'User'}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: 'primary.main',
              fontSize: '0.6rem',
              fontWeight: 700,
              letterSpacing: 1.5,
              textTransform: 'uppercase',
              fontFamily: '"Barlow Condensed", sans-serif',
            }}
          >
            {user?.role || 'Guest'}
          </Typography>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box component="nav" sx={{ width: { md: SIDEBAR_WIDTH }, flexShrink: { md: 0 } }}>
      {/* Temporary Drawer for mobile */}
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

      {/* Permanent Drawer for desktop */}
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
            borderColor: 'divider',
          },
        }}
        open
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
}