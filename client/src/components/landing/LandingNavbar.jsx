import { Box, Typography, Stack, Button, Link } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useState, useEffect } from 'react';

export default function LandingNavbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    // IntersectionObserver is much more reliable than scroll events
    const observer = new IntersectionObserver(
      ([entry]) => {
        // If the sentinel is NOT intersecting, it means we've scrolled down
        setScrolled(!entry.isIntersecting);
      },
      { threshold: [0] }
    );

    const sentinel = document.querySelector('#scroll-sentinel');
    if (sentinel) {
      observer.observe(sentinel);
    }

    // Fallback scroll listener just in case
    const handleScroll = () => {
      const scrollPos = window.scrollY || window.pageYOffset || document.documentElement.scrollTop;
      if (scrollPos > 20) setScrolled(true);
      else if (scrollPos === 0) setScrolled(false);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      if (sentinel) observer.unobserve(sentinel);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <Box sx={{ 
      py: scrolled ? 1.5 : 2.5, 
      px: { xs: 3, md: 8 }, 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center',
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      backgroundColor: scrolled ? 'rgba(10, 10, 10, 0.95)' : 'transparent',
      backdropFilter: scrolled ? 'blur(15px)' : 'none',
      zIndex: 1200,
      borderBottom: scrolled ? '1px solid rgba(255,255,255,0.1)' : '1px solid transparent',
      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
    }}>
      <Typography variant="h6" sx={{ 
        color: 'primary.main', 
        fontWeight: 900, 
        fontStyle: 'italic', 
        letterSpacing: 1, 
        fontSize: scrolled ? '1.1rem' : '1.3rem',
        transition: '0.4s'
      }}>
        PUMPO
      </Typography>
      
      <Stack direction="row" spacing={4} sx={{ display: { xs: 'none', md: 'flex' } }}>
        {['FEATURES', 'PROGRAMS', 'COACHES', 'PRICING'].map((item) => (
          <Link key={item} href={`#${item.toLowerCase()}`} underline="none" sx={{ 
            color: 'white', 
            fontWeight: 800, 
            fontSize: scrolled ? '0.65rem' : '0.7rem', 
            letterSpacing: 2,
            opacity: scrolled ? 0.6 : 0.9,
            transition: '0.2s',
            '&:hover': { opacity: 1, color: 'primary.main' }
          }}>
            {item}
          </Link>
        ))}
      </Stack>

      <Stack direction="row" spacing={3} sx={{ alignItems: "center" }}>
        <Box sx={{ display: 'flex', alignItems: 'center', height: '40px' }}>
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
              '&:hover': { opacity: 1 }
            }}
          >
            LOGIN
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
            transition: '0.4s',
            '&:hover': { bgcolor: 'white' }
          }}
        >
          JOIN NOW
        </Button>
      </Stack>
    </Box>
  );
}
