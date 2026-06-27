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
} from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';
import {
  Search as SearchIcon,
  LightMode as LightModeIcon,
  DarkMode as DarkModeIcon,
  Language as LanguageIcon,
  Menu as MenuIcon,
} from '@mui/icons-material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { logoutService } from '../../services/auth.service';
import { useUser, useAuthActions } from '../../store/auth/authSelectors';
import { useConfirm } from '../../context/ConfirmDialogContext';
import toast from 'react-hot-toast';
import NotificationPanel from './NotificationPanel';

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

export default function Navbar({ mode, onToggleMode, lang, onToggleLang, onMenuClick }) {
  const { t, isRTL } = useLanguage();
  const navigate      = useNavigate();
  const user          = useUser();
  const { clearAuth } = useAuthActions();
  const confirm       = useConfirm();

  const [anchorEl, setAnchorEl] = useState(null);
  const handleMenuOpen  = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleProfileClick = () => {
    handleMenuClose();
    if (user?.role === 'Coach') {
      navigate('/coach/dashboard/clients');
    } else {
      navigate('/dashboard/profile');
    }
  };

  const handleSettingsClick = () => {
    handleMenuClose();
    if (user?.role === 'Coach') {
      navigate('/coach/dashboard/settings');
    } else {
      navigate('/dashboard/settings');
    }
  };

  const handleLogout = async () => {
    handleMenuClose();
    const confirmed = await confirm({
      title:       'Sign Out',
      message:     'Are you sure you want to sign out? You will be redirected to the login page.',
      type:        'danger',
      icon:        'logout',
      confirmText: 'Sign Out',
    });
    if (!confirmed) return;

    try {
      await logoutService();
      clearAuth();
      toast.success('Logged out successfully');
      navigate('/login');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Logout failed');
    }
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
          top: 0, left: 0, right: 0,
          height: '2px',
          background: 'linear-gradient(90deg, transparent 0%, rgba(198,241,53,0.6) 50%, transparent 100%)',
          pointerEvents: 'none',
        },
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', gap: 2, minHeight: '56px !important', px: { xs: 2, md: 3 } }}>

        {/* Left: Hamburger + Breadcrumb */}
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

        {/* Center: Search */}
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

        {/* Right: Actions */}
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

          {/* Notifications */}
          <NotificationPanel iconBtnSx={iconBtnSx} />

          <Divider orientation="vertical" flexItem sx={{ mx: 0.5, opacity: 0.1 }} />

          {/* Profile trigger */}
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
                width: 26, height: 26,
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

          {/* Profile Dropdown */}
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
            <MenuItem onClick={handleProfileClick}>{t('sidebar.profile')}</MenuItem>
            <MenuItem onClick={handleSettingsClick}>{t('sidebar.settings')}</MenuItem>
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