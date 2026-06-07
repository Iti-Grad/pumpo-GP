import { Box, Typography, Button, Link, Avatar, Menu, MenuItem, Divider } from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import LanguageIcon from '@mui/icons-material/Language';
import { useIsAuthenticated, useUser, useAuthActions } from '../../store/auth/authSelectors';
import { logoutService } from '../../services/auth.service';
import toast from 'react-hot-toast';

export default function LandingNavbar() {
  const { t, lang, setLang, isRTL } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const navigate = useNavigate();

  const isAuthenticated = useIsAuthenticated();
  const user = useUser();
  const { clearAuth } = useAuthActions();

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY || window.pageYOffset || document.documentElement.scrollTop;
      if (scrollPos > 20) setScrolled(true);
      else if (scrollPos === 0) setScrolled(false);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { key: 'features', label: t('landing.navbar.features') },
    { key: 'programs', label: t('landing.navbar.programs') },
    { key: 'coaches', label: t('landing.navbar.coaches') },
    { key: 'pricing', label: t('landing.navbar.pricing') },
  ];

  const handleMenuOpen = (e) => setAnchorEl(e.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleLogout = async () => {
    handleMenuClose();
    try {
      await logoutService();
      clearAuth();
      toast.success('Logged out successfully');
      navigate('/landing');
    } catch (err) {
      const message = err?.response?.data?.message || 'Logout failed';
      toast.error(message);
    }
  };

  const handleGoToDashboard = () => {
    handleMenuClose();
    if (user?.role === 'Coach' || user?.role === 'Admin') {
      navigate('/coach/dashboard');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <Box dir={isRTL ? 'rtl' : 'ltr'} sx={{
      py: scrolled ? 1.5 : 2.5,
      px: { xs: 3, md: 8 },
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      position: 'fixed',
      top: 0, left: 0, right: 0,
      backgroundColor: scrolled ? 'rgba(10, 10, 10, 0.95)' : 'transparent',
      backdropFilter: scrolled ? 'blur(15px)' : 'none',
      zIndex: 1200,
      borderBottom: scrolled ? '1px solid rgba(255,255,255,0.1)' : '1px solid transparent',
      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
    }}>

      {/* Logo */}
      <Typography
        component={RouterLink}
        to="/landing"
        variant="h6"
        sx={{
          color: 'primary.main',
          fontWeight: 900,
          fontStyle: 'italic',
          letterSpacing: 1,
          fontSize: scrolled ? '1.9rem' : '2.1rem',
          transition: '0.4s',
          textShadow: '0 0 20px rgba(198, 241, 53, 0.6), 0 0 40px rgba(198, 241, 53, 0.5)',
          textDecoration: 'none',
          cursor: 'pointer',
        }}
      >
        PUMPO
      </Typography>

      {/* Nav Items */}
      <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 4 }}>
        {navItems.map((item) => (
          <Link key={item.key} href={`#${item.key}`} underline="none" sx={{
            color: 'white',
            fontWeight: 800,
            fontSize: scrolled ? '0.65rem' : '0.7rem',
            letterSpacing: 2,
            opacity: scrolled ? 0.6 : 0.9,
            transition: '0.2s',
            whiteSpace: 'nowrap',
            '&:hover': { opacity: 1, color: 'primary.main' }
          }}>
            {item.label}
          </Link>
        ))}
      </Box>

      {/* Right Side */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>

        {/* Language Toggle */}
        <Box
          onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.8,
            px: 1.5,
            py: 0.5,
            cursor: 'pointer',
            bgcolor: 'rgba(26, 26, 26, 0.7)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '100px',
            userSelect: 'none',
            transition: 'all 0.2s ease',
            '&:hover': {
              bgcolor: 'rgba(35, 35, 35, 0.9)',
              borderColor: 'rgba(198, 241, 53, 0.4)',
            }
          }}
        >
          <LanguageIcon sx={{ fontSize: '1rem', color: '#C6F135' }} />
          <Typography sx={{
            fontSize: '0.7rem',
            fontWeight: 800,
            letterSpacing: '0.5px',
            textTransform: 'uppercase',
            color: '#fff',
          }}>
            {lang === 'en' ? 'AR' : 'EN'}
          </Typography>
        </Box>

        {isAuthenticated && user ? (
          // ── Logged In: show user avatar + dropdown ──
          <>
            <Box
              onClick={handleMenuOpen}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                cursor: 'pointer',
                px: 1.5,
                py: 0.6,
                borderRadius: '100px',
                border: '1px solid rgba(198,241,53,0.2)',
                bgcolor: 'rgba(198,241,53,0.05)',
                transition: 'all 0.2s',
                '&:hover': {
                  borderColor: 'rgba(198,241,53,0.5)',
                  bgcolor: 'rgba(198,241,53,0.1)',
                },
              }}
            >
              <Avatar
                sx={{
                  width: 28,
                  height: 28,
                  bgcolor: '#C6F135',
                  color: '#0A0A0A',
                  fontSize: '0.75rem',
                  fontWeight: 900,
                }}
              >
                {user?.fullName?.charAt(0).toUpperCase() || 'U'}
              </Avatar>
              <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                <Typography sx={{
                  fontSize: '0.7rem',
                  fontWeight: 800,
                  color: 'white',
                  letterSpacing: 1,
                  lineHeight: 1,
                  textTransform: 'uppercase',
                }}>
                  {user?.username?.toUpperCase() || 'USER'}
                </Typography>
                <Typography sx={{
                  fontSize: '0.55rem',
                  fontWeight: 700,
                  color: '#C6F135',
                  letterSpacing: 1.5,
                  textTransform: 'uppercase',
                }}>
                  {user?.role}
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
                  bgcolor: '#111',
                  border: '1px solid rgba(198,241,53,0.15)',
                  borderRadius: 2,
                  boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
                  minWidth: 180,
                  '& .MuiMenuItem-root': {
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    letterSpacing: 1,
                    color: 'rgba(255,255,255,0.8)',
                    py: 1,
                    '&:hover': {
                      bgcolor: 'rgba(198,241,53,0.08)',
                      color: '#C6F135',
                    },
                  },
                },
              }}
            >
              <MenuItem onClick={handleGoToDashboard}>Dashboard</MenuItem>
              <MenuItem onClick={handleMenuClose}>Profile</MenuItem>
              <MenuItem onClick={handleMenuClose}>Settings</MenuItem>
              <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />
              <MenuItem onClick={handleLogout} sx={{ color: '#f87171 !important' }}>
                Logout
              </MenuItem>
            </Menu>
          </>
        ) : (
          // ── Not Logged In: show Login + Join Now ──
          <>
            <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', height: '40px' }}>
              <Link
                component={RouterLink}
                to="/login"
                underline="none"
                sx={{
                  color: 'white',
                  fontWeight: 800,
                  fontSize: '0.75rem',
                  letterSpacing: 1,
                  opacity: 0.8,
                  whiteSpace: 'nowrap',
                  '&:hover': { opacity: 1 }
                }}
              >
                {t('landing.navbar.login')}
              </Link>
            </Box>

            <Button
              component={RouterLink}
              to="/register"
              variant="contained"
              sx={{
                borderRadius: 10,
                px: scrolled ? 2.5 : 3.5,
                py: scrolled ? 0.8 : 1.2,
                bgcolor: 'primary.main',
                color: 'black',
                fontWeight: 900,
                fontSize: '0.75rem',
                whiteSpace: 'nowrap',
                transition: '0.4s',
                '&:hover': { bgcolor: 'white' }
              }}
            >
              {t('landing.navbar.join_now')}
            </Button>
          </>
        )}
      </Box>
    </Box>
  );
}