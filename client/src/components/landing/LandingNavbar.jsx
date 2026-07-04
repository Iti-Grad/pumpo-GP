import { Box, Typography, Link, Button, Avatar } from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import LanguageIcon from '@mui/icons-material/Language';
import useAuthStore from '../../store/auth/authStore';

export default function LandingNavbar() {
  const { t, lang, setLang, isRTL } = useLanguage();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();

  const dashboardPath = user?.role === 'Coach' ? '/coach/dashboard' : '/dashboard';
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const sentinel = document.getElementById('scroll-sentinel');
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      ([entry]) => setScrolled(!entry.isIntersecting),
      { threshold: 0 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  // nav items: anchor links for sections, route for coaches
  const navItems = [
    { key: 'home', label: t('landing.navbar.home'), href: '/landing', isRoute: true },
    { key: 'features', label: t('landing.navbar.features'), href: '/landing#features', isRoute: false },
    { key: 'coaches', label: t('landing.navbar.coaches'), href: '/coaches', isRoute: true },
    // { key: 'pricing', label: t('landing.navbar.pricing'), href: '#pricing', isRoute: false },
  ];

  const linkSx = {
    color: 'white',
    fontWeight: 800,
    fontSize: scrolled ? '0.65rem' : '0.7rem',
    letterSpacing: 2,
    opacity: scrolled ? 0.6 : 0.9,
    transition: '0.2s',
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    '&:hover': { opacity: 1, color: 'primary.main' },
  };

  return (
    <Box
      dir={isRTL ? 'rtl' : 'ltr'}
      sx={{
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
      }}
    >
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
        {navItems.map((item) =>
          item.isRoute ? (
            <Link
              key={item.key}
              component={RouterLink}
              to={item.href}
              underline="none"
              sx={linkSx}
            >
              {item.label}
            </Link>
          ) : (
            <Link
              key={item.key}
              href={item.href}
              underline="none"
              sx={linkSx}
            >
              {item.label}
            </Link>
          )
        )}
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
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
            userSelect: 'none',
            transition: 'all 0.2s ease',
            '&:hover': {
              bgcolor: 'rgba(35, 35, 35, 0.9)',
              borderColor: 'rgba(198, 241, 53, 0.4)',
            },
          }}
        >
          <LanguageIcon sx={{ fontSize: '1rem', color: '#C6F135' }} />
          <Typography sx={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.5px', textTransform: 'uppercase', color: '#fff' }}>
            {lang === 'en' ? 'AR' : 'EN'}
          </Typography>
        </Box>

        {isAuthenticated ? (
          /* ── Logged-in user → go to dashboard ── */
          <Button
            onClick={() => navigate(dashboardPath)}
            sx={{
              display: 'flex', alignItems: 'center', gap: 1.2,
              borderRadius: 10, px: 1.5, py: 0.6,
              bgcolor: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.12)',
              color: 'white', textTransform: 'none',
              transition: 'all 0.2s',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.1)', borderColor: 'primary.main' },
            }}
          >
            <Avatar
              src={user?.profile?.avatar}
              sx={{ width: 28, height: 28, fontSize: '0.7rem', fontWeight: 900, bgcolor: 'primary.main', color: '#000' }}
            >
              {(user?.username || user?.email || '?')[0].toUpperCase()}
            </Avatar>
            <Box sx={{ display: { xs: 'none', sm: 'block' }, textAlign: 'left' }}>
              <Typography sx={{ fontSize: '0.72rem', fontWeight: 800, lineHeight: 1.1, color: '#fff' }}>
                {user?.profile?.fullName || user?.username || 'My Account'}
              </Typography>
              <Typography sx={{ fontSize: '0.58rem', fontWeight: 600, color: 'primary.main', letterSpacing: 0.5, textTransform: 'uppercase' }}>
                {user?.role === 'Coach' ? 'Coach Dashboard' : 'My Dashboard'}
              </Typography>
            </Box>
          </Button>
        ) : (
          <>
            {/* Login */}
            <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', height: '40px' }}>
              <Link
                component={RouterLink}
                to="/login"
                underline="none"
                sx={{ color: 'white', fontWeight: 800, fontSize: '0.75rem', letterSpacing: 1, opacity: 0.8, whiteSpace: 'nowrap', '&:hover': { opacity: 1 } }}
              >
                {t('landing.navbar.login')}
              </Link>
            </Box>

            {/* Join Now */}
            <Button
              component={RouterLink}
              to="/register"
              variant="contained"
              sx={{
                borderRadius: 10,
                px: scrolled ? 2.5 : 3.5,
                py: scrolled ? 0.8 : 1.2,
                bgcolor: 'primary.main', color: 'black', fontWeight: 900,
                fontSize: '0.75rem', whiteSpace: 'nowrap', transition: '0.4s',
                '&:hover': { bgcolor: 'white' },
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
