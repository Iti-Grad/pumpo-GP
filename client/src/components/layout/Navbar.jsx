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
  NotificationsNoneOutlined as NotificationsNoneIcon,
  LightMode as LightModeIcon,
  DarkMode as DarkModeIcon,
  Language as LanguageIcon,
  Menu as MenuIcon,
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

  // shared style for the icon action buttons — bordered, like landing nav icons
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
        // same dark bg as landing navbar
        backgroundColor: 'background.paper',
        borderBottom: '1px solid',
        borderColor: 'divider',
        color: 'text.primary',
        top: 0,
        zIndex: (theme) => theme.zIndex.appBar,
        // subtle top lime line — like a "power stripe"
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
          <IconButton
            color="inherit"
            onClick={onMenuClick}
            sx={{
              ...iconBtnSx,
              display: { md: 'none' },
            }}
          >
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
              <Box
                component="span"
                sx={{
                  color: 'primary.main',
                  fontWeight: 800,
                }}
              >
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
                // default border
                '& fieldset': {
                  borderColor: 'rgba(255,255,255,0.06)',
                  borderWidth: '1px',
                },
                // hover
                '&:hover fieldset': {
                  borderColor: 'rgba(198,241,53,0.25)',
                },
                // focus — lime glow like landing inputs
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

          {/* Notifications */}
          <Box sx={{ position: 'relative', display: { xs: 'none', sm: 'block' } }}>
            <IconButton sx={iconBtnSx}>
              <NotificationsNoneIcon sx={{ fontSize: '1rem' }} />
            </IconButton>
            {/* notification dot */}
            <Box
              sx={{
                position: 'absolute',
                top: 6,
                right: 6,
                width: 6,
                height: 6,
                borderRadius: '50%',
                bgcolor: 'primary.main',
                boxShadow: '0 0 6px rgba(198,241,53,0.8)',
                pointerEvents: 'none',
              }}
            />
          </Box>

          {/* Divider */}
          <Divider orientation="vertical" flexItem sx={{ mx: 0.5, opacity: 0.1 }} />

          {/* Profile — styled like landing "LOGIN" button area */}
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
              E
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
                ELITE_01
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
                Athlete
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