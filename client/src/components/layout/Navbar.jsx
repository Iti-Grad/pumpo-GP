import {
  AppBar,
  Toolbar,
  Box,
  Typography,
  IconButton,
  Tooltip,
  InputAdornment,
  TextField,
  Menu,
  MenuItem,
  Avatar,
  Divider,
  Badge,
  List,
  ListItem,
  ListItemText,
  Button,
} from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';
import {
  Search as SearchIcon,
  NotificationsNoneOutlined as NotificationsNoneIcon,
  LightMode as LightModeIcon,
  DarkMode as DarkModeIcon,
  Language as LanguageIcon,
  Menu as MenuIcon,
  FitnessCenter as FitnessCenterIcon,
  Restaurant as RestaurantIcon,
  CheckCircle as CheckCircleIcon,
  Notifications as NotificationsIcon,
} from '@mui/icons-material';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { logoutService } from '../../services/auth.service';
import { useUser, useAuthActions } from '../../store/auth/authSelectors';
import toast from 'react-hot-toast';
import { useThemeMode } from '../../context/ThemeContext';
import { getAccentColor, getLimeAlpha } from '../../theme/glowStripe';
import {
  useCustomerNotifications,
  useUnreadCount,
  useFetchNotifications,
  useMarkAsRead,
  useMarkAllAsRead,
} from '../../store/customer/notifications/customerNotificationsSelectors';

const NOTIF_ICONS = {
  WORKOUT_PLAN_PUBLISHED: <FitnessCenterIcon sx={{ fontSize: '0.9rem' }} />,
  NUTRITION_TARGETS_SET: <RestaurantIcon sx={{ fontSize: '0.9rem' }} />,
  CHECKIN_SUBMITTED: <CheckCircleIcon sx={{ fontSize: '0.9rem' }} />,
  WORKOUT_LOG_SUBMITTED: <FitnessCenterIcon sx={{ fontSize: '0.9rem' }} />,
  NUTRITION_LOG_SUBMITTED: <RestaurantIcon sx={{ fontSize: '0.9rem' }} />,
  DEFAULT: <NotificationsIcon sx={{ fontSize: '0.9rem' }} />,
};

const timeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
};

export default function Navbar({ mode, onToggleMode, lang, onToggleLang, onMenuClick }) {
  const { t, isRTL } = useLanguage();
  const { mode: themeMode } = useThemeMode();
  const isDark = themeMode === 'dark';

  const [anchorEl, setAnchorEl] = useState(null);
  const [notifAnchorEl, setNotifAnchorEl] = useState(null);

  const navigate = useNavigate();
  const user = useUser();
  const { clearAuth } = useAuthActions();

  const notifications = useCustomerNotifications();
  const unreadCount = useUnreadCount();
  const fetchNotifications = useFetchNotifications();
  const markAsRead = useMarkAsRead();
  const markAllAsRead = useMarkAllAsRead();

  useEffect(() => {
    fetchNotifications();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleLogout = async () => {
    handleMenuClose();
    try {
      await logoutService();
      clearAuth();
      toast.success('Logged out successfully');
      navigate('/login');
    } catch (error) {
      const serverMessage = error.response?.data?.message || 'Logout failed';
      toast.error(serverMessage);
    }
  };

  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleNotifOpen = (event) => setNotifAnchorEl(event.currentTarget);
  const handleNotifClose = () => setNotifAnchorEl(null);

  const handleNotifClick = (notif) => {
    if (!notif.isRead) markAsRead(notif._id);
  };

  const handleMarkAllRead = () => {
    markAllAsRead();
  };

  const iconBtnSx = {
    width: 34,
    height: 34,
    borderRadius: 1.5,
    border: '1px solid',
    borderColor: 'rgba(255,255,255,0.07)',
    color: 'text.secondary',
    transition: 'all 0.2s ease',
    '&:hover': {
      borderColor: 'primary.main',
      color: 'primary.main',
      bgcolor: 'rgba(198,241,53,0.06)',
    },
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        backgroundColor: 'background.paper',
        borderBottom: '1px solid',
        borderColor: 'divider',
        color: 'text.primary',
        top: 0,
        zIndex: (theme) => theme.zIndex.appBar,
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: 'linear-gradient(90deg, transparent 0%, rgba(198,241,53,0.6) 50%, transparent 100%)',
          pointerEvents: 'none',
        },
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', gap: 2, minHeight: '56px !important', px: { xs: 2, md: 3 } }}>

        {/* ─── Left: Hamburger + Breadcrumb ─── */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <IconButton color="inherit" onClick={onMenuClick} sx={{ ...iconBtnSx, display: { md: 'none' } }}>
            <MenuIcon sx={{ fontSize: '1.1rem' }} />
          </IconButton>
          <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
            <Typography
              variant="caption"
              sx={{
                color: 'text.disabled',
                fontWeight: 700,
                letterSpacing: 1.5,
                fontSize: '0.65rem',
                fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
                textTransform: 'uppercase',
              }}
            >
              {t('navbar.dashboard')}
              {' / '}
              <Box component="span" sx={{ color: 'primary.main', fontWeight: 800 }}>
                {t('navbar.performance_view')}
              </Box>
            </Typography>
          </Box>
        </Box>

        {/* ─── Center: Search ─── */}
        <Box sx={{ flex: 1, maxWidth: 340, display: { xs: 'none', md: 'block' } }}>
          <TextField
            fullWidth
            size="small"
            placeholder={t('placeholders.search')}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" sx={{ color: 'text.disabled', fontSize: '0.9rem' }} />
                  </InputAdornment>
                ),
              },
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 1.5,
                backgroundColor: 'background.default',
                height: 34,
                fontSize: '0.78rem',
                letterSpacing: 0.5,
                fontFamily: '"Barlow Condensed", "Oswald", "Cairo", sans-serif',
                fontWeight: 600,
                '& fieldset': { borderColor: 'rgba(255,255,255,0.06)', borderWidth: '1px' },
                '&:hover fieldset': { borderColor: 'rgba(198,241,53,0.25)' },
                '&.Mui-focused fieldset': {
                  borderColor: 'primary.main',
                  borderWidth: '1px',
                  boxShadow: '0 0 0 3px rgba(198,241,53,0.08)',
                },
              },
              '& input::placeholder': {
                color: 'text.disabled',
                opacity: 1,
                fontSize: '0.75rem',
                letterSpacing: 1,
                textTransform: 'uppercase',
              },
            }}
          />
        </Box>

        {/* ─── Right: Actions ─── */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>

          {/* Language Toggle */}
          <Tooltip title={lang === 'en' ? 'العربية' : 'English'}>
            <IconButton onClick={onToggleLang} sx={iconBtnSx}>
              <LanguageIcon sx={{ fontSize: '1rem' }} />
            </IconButton>
          </Tooltip>

          {/* Theme Toggle */}
          <Tooltip title={mode === 'dark' ? t('navbar.tooltips.light_mode') : t('navbar.tooltips.dark_mode')}>
            <IconButton onClick={onToggleMode} sx={iconBtnSx}>
              {mode === 'dark'
                ? <LightModeIcon sx={{ fontSize: '1rem' }} />
                : <DarkModeIcon sx={{ fontSize: '1rem' }} />}
            </IconButton>
          </Tooltip>

          {/* ─── Notifications ─── */}
          <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
            <IconButton onClick={handleNotifOpen} sx={iconBtnSx}>
              <Badge
                badgeContent={unreadCount}
                sx={{
                  '& .MuiBadge-badge': {
                    bgcolor: getAccentColor(isDark),
                    color: '#0A0A0A',
                    fontSize: '0.55rem',
                    fontWeight: 900,
                    fontFamily: '"Barlow Condensed", sans-serif',
                    minWidth: 16,
                    height: 16,
                    padding: '0 4px',
                  },
                }}
              >
                <NotificationsNoneIcon sx={{ fontSize: '1rem' }} />
              </Badge>
            </IconButton>

            {/* Notifications Dropdown */}
            <Menu
              anchorEl={notifAnchorEl}
              open={Boolean(notifAnchorEl)}
              onClose={handleNotifClose}
              transformOrigin={{ horizontal: isRTL ? 'left' : 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: isRTL ? 'left' : 'right', vertical: 'bottom' }}
              PaperProps={{
                sx: {
                  mt: 1,
                  border: '1px solid',
                  borderColor: getLimeAlpha(isDark, 0.15),
                  bgcolor: 'background.paper',
                  borderRadius: 2,
                  boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                  width: 340,
                  maxHeight: 480,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                },
              }}
            >
              {/* Header */}
              <Box sx={{ px: 2, py: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography sx={{ fontFamily: '"Barlow Condensed", "Oswald", sans-serif', fontWeight: 900, fontSize: '0.85rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.primary' }}>
                  Notifications
                  {unreadCount > 0 && (
                    <Box component="span" sx={{ ml: 1, px: 0.8, py: 0.2, borderRadius: 1, bgcolor: getLimeAlpha(isDark, 0.1), color: getAccentColor(isDark), fontSize: '0.65rem', fontWeight: 800 }}>
                      {unreadCount} new
                    </Box>
                  )}
                </Typography>
                {unreadCount > 0 && (
                  <Button
                    onClick={handleMarkAllRead}
                    size="small"
                    sx={{ fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.65rem', letterSpacing: 1, color: getAccentColor(isDark), p: 0, minWidth: 'auto', '&:hover': { bgcolor: 'transparent', opacity: 0.7 } }}
                  >
                    MARK ALL READ
                  </Button>
                )}
              </Box>

              {/* Notifications List */}
              <List sx={{ overflow: 'auto', flex: 1, py: 0 }}>
                {notifications.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <NotificationsNoneIcon sx={{ fontSize: '2rem', color: 'text.disabled', mb: 1 }} />
                    <Typography sx={{ fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, fontSize: '0.75rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.disabled' }}>
                      No notifications
                    </Typography>
                  </Box>
                ) : (
                  notifications.map((notif, index) => (
                    <Box key={notif._id}>
                      <ListItem
                        onClick={() => handleNotifClick(notif)}
                        sx={{
                          px: 2,
                          py: 1.5,
                          cursor: 'pointer',
                          bgcolor: notif.isRead ? 'transparent' : getLimeAlpha(isDark, 0.03),
                          borderLeft: notif.isRead ? '3px solid transparent' : `3px solid ${getAccentColor(isDark)}`,
                          '&:hover': { bgcolor: getLimeAlpha(isDark, 0.04) },
                          transition: 'all 0.2s',
                          gap: 1.5,
                          alignItems: 'flex-start',
                        }}
                      >
                        {/* Icon */}
                        <Box
                          sx={{
                            width: 32,
                            height: 32,
                            borderRadius: 1.5,
                            bgcolor: notif.isRead ? getLimeAlpha(isDark, 0.04) : getLimeAlpha(isDark, 0.1),
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: notif.isRead ? 'text.disabled' : getAccentColor(isDark),
                            flexShrink: 0,
                            mt: 0.3,
                          }}
                        >
                          {NOTIF_ICONS[notif.type] || NOTIF_ICONS.DEFAULT}
                        </Box>

                        <ListItemText
                          primary={notif.content}
                          secondary={timeAgo(notif.createdAt)}
                          slotProps={{
                            primary: {
                              sx: {
                                fontFamily: '"Barlow Condensed", "Cairo", sans-serif',
                                fontSize: '0.82rem',
                                fontWeight: notif.isRead ? 500 : 700,
                                color: notif.isRead ? 'text.secondary' : 'text.primary',
                                lineHeight: 1.4,
                              },
                            },
                            secondary: {
                              sx: {
                                fontFamily: '"Barlow Condensed", sans-serif',
                                fontSize: '0.65rem',
                                fontWeight: 700,
                                letterSpacing: 0.5,
                                color: 'text.disabled',
                                mt: 0.3,
                              },
                            },
                          }}
                        />

                        {/* Unread dot */}
                        {!notif.isRead && (
                          <Box
                            sx={{
                              width: 7,
                              height: 7,
                              borderRadius: '50%',
                              bgcolor: getAccentColor(isDark),
                              flexShrink: 0,
                              mt: 0.8,
                              boxShadow: `0 0 6px ${getLimeAlpha(isDark, 0.6)}`,
                            }}
                          />
                        )}
                      </ListItem>
                      {index < notifications.length - 1 && (
                        <Divider sx={{ opacity: 0.06 }} />
                      )}
                    </Box>
                  ))
                )}
              </List>
            </Menu>
          </Box>

          <Divider orientation="vertical" flexItem sx={{ mx: 0.5, opacity: 0.1 }} />

          {/* Profile */}
          <Box
            onClick={handleMenuOpen}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              cursor: 'pointer',
              px: 1.5,
              py: 0.6,
              borderRadius: 1.5,
              border: '1px solid',
              borderColor: 'rgba(198,241,53,0.15)',
              bgcolor: 'rgba(198,241,53,0.04)',
              transition: 'all 0.2s ease',
              '&:hover': {
                borderColor: 'primary.main',
                bgcolor: 'rgba(198,241,53,0.08)',
                boxShadow: '0 0 12px rgba(198,241,53,0.12)',
              },
            }}
          >
            <Avatar
              sx={{
                width: 26,
                height: 26,
                bgcolor: 'primary.main',
                color: '#0A0A0A',
                fontSize: '0.7rem',
                fontWeight: 800,
                fontFamily: '"Barlow Condensed", sans-serif',
              }}
            >
              {user?.fullName?.charAt(0).toUpperCase() || 'U'}
            </Avatar>
            <Box sx={{ display: { xs: 'none', lg: 'block' } }}>
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 800,
                  display: 'block',
                  lineHeight: 1,
                  color: 'text.primary',
                  letterSpacing: 1,
                  fontSize: '0.65rem',
                  fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
                  textTransform: 'uppercase',
                }}
              >
                {user?.username?.toUpperCase() || 'USER'}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: 'primary.main',
                  fontSize: '0.55rem',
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

          {/* Dropdown Menu */}
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            transformOrigin={{ horizontal: isRTL ? 'left' : 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: isRTL ? 'left' : 'right', vertical: 'bottom' }}
            PaperProps={{
              sx: {
                mt: 1,
                border: '1px solid rgba(198,241,53,0.15)',
                bgcolor: 'background.paper',
                borderRadius: 2,
                boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                minWidth: 160,
                '& .MuiMenuItem-root': {
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  letterSpacing: 1,
                  fontFamily: '"Barlow Condensed", "Oswald", "Cairo", sans-serif',
                  textTransform: 'uppercase',
                  py: 1,
                  '&:hover': {
                    bgcolor: 'rgba(198,241,53,0.06)',
                    color: 'primary.main',
                  },
                },
              },
            }}
          >
            <MenuItem onClick={handleMenuClose}>{t('sidebar.profile') || 'Profile'}</MenuItem>
            <MenuItem onClick={handleMenuClose}>{t('sidebar.settings') || 'Settings'}</MenuItem>
            <Divider sx={{ opacity: 0.1 }} />
            <MenuItem onClick={handleLogout} sx={{ color: 'error.main !important' }}>
              {t('sidebar.logout')}
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
}