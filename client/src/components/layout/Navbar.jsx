import {
  AppBar, Toolbar, Box, Typography,
  IconButton, Tooltip, InputAdornment, TextField, Menu, MenuItem, Avatar
} from '@mui/material';
import { useLanguage } from '../../context/LanguageContext';
import {
  Search as SearchIcon,
  NotificationsNoneOutlined as NotificationsNoneIcon,
  LightMode as LightModeIcon,
  DarkMode as DarkModeIcon,
  Language as LanguageIcon,
  Menu as MenuIcon,
  AccountCircle as AccountCircleIcon
} from '@mui/icons-material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { logoutService } from '../../services/auth.service';
import toast from 'react-hot-toast';

export default function Navbar({ mode, onToggleMode, lang, onToggleLang, onMenuClick }) {
  const { t, isRTL } = useLanguage();
  const [anchorEl, setAnchorEl] = useState(null);
const navigate = useNavigate();

const handleLogout = async () => {
  handleMenuClose();
  try {
    await logoutService();
    localStorage.removeItem('token');
    toast.success('Logged out successfully');
    navigate('/login');
  } catch (error) {
    const serverMessage = error.response?.data?.message || 'Logout failed';
    toast.error(serverMessage);
  }
};
  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  return (
    <AppBar
      position="sticky"
      sx={{
        backgroundColor: 'background.paper',
        borderBottom: 1,
        borderColor: 'divider',
        boxShadow: 'none',
        color: 'text.primary',
        top: 0,
        zIndex: (theme) => theme.zIndex.appBar,
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', gap: 2 }}>
        {/* Left Side: Menu Toggle + Breadcrumb */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 } }}>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={onMenuClick}
            sx={{ display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>

          <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
              {t('navbar.dashboard')} / <span style={{ color: 'var(--mui-palette-primary-main)', fontWeight: 700 }}>{t('navbar.performance_view')}</span>
            </Typography>
          </Box>
        </Box>

        {/* Center: Search (Hidden on mobile) */}
        <Box sx={{ flex: 1, maxWidth: 400, display: { xs: 'none', md: 'block' } }}>
          <TextField
            fullWidth
            size="small"
            placeholder={t('placeholders.search')}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
              },
            }}
            sx={{ 
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                backgroundColor: 'background.default',
                '& fieldset': { borderColor: 'transparent' },
              }
            }}
          />
        </Box>

        {/* Right Side: Actions */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 } }}>
          <Tooltip title={lang === 'en' ? 'العربية' : 'English'}>
            <IconButton onClick={onToggleLang} color="inherit">
              <LanguageIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title={mode === 'dark' ? t('navbar.tooltips.light_mode') : t('navbar.tooltips.dark_mode')}>
            <IconButton onClick={onToggleMode} color="inherit">
              {mode === 'dark' ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}
            </IconButton>
          </Tooltip>

          <IconButton color="inherit" sx={{ display: { xs: 'none', sm: 'flex' } }}>
            <NotificationsNoneIcon fontSize="small" />
          </IconButton>

          {/* User Profile */}
          <Box
            onClick={handleMenuOpen}
            sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 1, 
              cursor: 'pointer',
              ml: isRTL ? 0 : 1,
              mr: isRTL ? 1 : 0,
              p: 0.5,
              borderRadius: 2,
              '&:hover': { bgcolor: 'action.hover' }
            }}
          >
            <Avatar 
              sx={{ 
                width: 32, 
                height: 32, 
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                fontSize: 14,
                fontWeight: 700
              }}
            >
              E
            </Avatar>
            <Box sx={{ display: { xs: 'none', lg: 'block' } }}>
              <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', lineHeight: 1 }}>
                ELITE_01
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 10 }}>
                Athlete
              </Typography>
            </Box>
          </Box>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            transformOrigin={{ horizontal: isRTL ? 'left' : 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: isRTL ? 'left' : 'right', vertical: 'bottom' }}
          >
            <MenuItem onClick={handleMenuClose}>{t('sidebar.profile') || 'Profile'}</MenuItem>
            <MenuItem onClick={handleMenuClose}>{t('sidebar.settings') || 'Settings'}</MenuItem>
            <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>{t('sidebar.logout')}</MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
}