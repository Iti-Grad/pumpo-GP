import { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Container, TextField, InputAdornment,
  CircularProgress, useTheme,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CoachCard from '../../components/landing/CoachCard';
import LandingNavbar from '../../components/landing/LandingNavbar';
import LandingFooter from '../../components/landing/LandingFooter';
import { useLanguage } from '../../context/LanguageContext';
import { fetchCoachesService } from '../../services/coaches.service';

export default function CoachesPage() {
  const theme = useTheme();
  const { t, isRTL } = useLanguage();

  const [coaches, setCoaches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const loadCoaches = useCallback(async (searchVal) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchCoachesService({ search: searchVal, limit: 50 });
      setCoaches(res.data?.data?.docs ?? []);
    } catch {
      setError(t('coaches.error_loading_coaches'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => { loadCoaches(''); }, [loadCoaches]);

  useEffect(() => {
    const timer = setTimeout(() => loadCoaches(search), 400);
    return () => clearTimeout(timer);
  }, [search, loadCoaches]);

  return (
    <Box dir={isRTL ? 'rtl' : 'ltr'} sx={{ bgcolor: '#0A0A0A', minHeight: '100vh', color: '#fff' }}>
      <Box id="scroll-sentinel" sx={{ position: 'absolute', top: 0, height: '10px', width: '100%', pointerEvents: 'none', zIndex: -1 }} />
      <LandingNavbar />

      {/* ── Hero ── */}
      <Box
        sx={{
          position: 'relative',
          pt: { xs: 16, md: 22 },
          pb: { xs: 8, md: 12 },
          textAlign: 'center',
          overflow: 'hidden',
        }}
      >
        {/* Green radial glow */}
        <Box sx={{
          position: 'absolute',
          top: '10%', left: '50%',
          transform: 'translateX(-50%)',
          width: 700, height: 400,
          borderRadius: '50%',
          background: `radial-gradient(ellipse, ${theme.palette.primary.main}18 0%, transparent 70%)`,
          pointerEvents: 'none',
        }} />

        {/* Decorative grid dots */}
        <Box sx={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.04) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          pointerEvents: 'none',
          maskImage: 'radial-gradient(ellipse 80% 60% at 50% 0%, black 40%, transparent 100%)',
        }} />

        <Container maxWidth="md" sx={{ position: 'relative' }}>
          {/* Overline label */}
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              px: 2,
              py: 0.6,
              mb: 3,
              borderRadius: '100px',
              border: `1px solid ${theme.palette.primary.main}40`,
              bgcolor: `${theme.palette.primary.main}12`,
            }}
          >
            <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: theme.palette.primary.main }} />
            <Typography sx={{ color: theme.palette.primary.main, fontSize: '11px', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
              {t('coaches.find_your_coach')}
            </Typography>
          </Box>

          {/* Headline */}
          <Typography
            variant="h1"
            sx={{
              color: '#fff',
              fontWeight: 900,
              fontSize: { xs: '38px', sm: '52px', md: '68px' },
              lineHeight: 1.02,
              letterSpacing: '-0.025em',
              mb: 2.5,
            }}
          >
            {t('coaches.world_class_coaches')}{' '}
            <Box
              component="span"
              sx={{
                color: theme.palette.primary.main,
                position: 'relative',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  bottom: -4, left: 0, right: 0,
                  height: '3px',
                  borderRadius: '2px',
                  bgcolor: theme.palette.primary.main,
                  opacity: 0.4,
                },
              }}
            >
              {t('coaches.world_class')}
            </Box>
          </Typography>

          <Typography sx={{ color: 'rgba(255,255,255,0.45)', fontSize: { xs: '15px', md: '17px' }, maxWidth: 480, mx: 'auto', lineHeight: 1.7, mb: 5 }}>
            {t('coaches.coaches_subtitle')}
          </Typography>

          {/* Search */}
          <Box sx={{ maxWidth: 520, mx: 'auto' }}>
            <TextField
              fullWidth
              placeholder={t('coaches.search_placeholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: 'rgba(255,255,255,0.3)', fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'rgba(255,255,255,0.05)',
                  backdropFilter: 'blur(12px)',
                  borderRadius: '14px',
                  color: '#fff',
                  fontSize: '15px',
                  py: 0.5,
                  '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
                  '&:hover fieldset': { borderColor: `${theme.palette.primary.main}60` },
                  '&.Mui-focused fieldset': { borderColor: theme.palette.primary.main },
                },
                '& input::placeholder': { color: 'rgba(255,255,255,0.28)' },
              }}
            />
          </Box>
        </Container>
      </Box>

      {/* ── Grid ── */}
      <Container maxWidth="lg" sx={{ pb: 14 }}>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 16 }}>
            <CircularProgress sx={{ color: theme.palette.primary.main }} size={36} />
          </Box>
        ) : error ? (
          <Box sx={{ textAlign: 'center', py: 16 }}>
            <Typography sx={{ color: 'rgba(255,255,255,0.35)', fontSize: '16px' }}>{error}</Typography>
          </Box>
        ) : coaches.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 16 }}>
            <Typography sx={{ fontSize: '44px', mb: 2 }}>🔍</Typography>
            <Typography sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '16px' }}>
              {t('coaches.no_coaches_found')}
            </Typography>
          </Box>
        ) : (
          <>
            {/* Count row */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4 }}>
              <Box sx={{ height: '1px', flex: 1, bgcolor: 'rgba(255,255,255,0.06)' }} />
              <Typography sx={{ color: 'rgba(255,255,255,0.28)', fontSize: '12px', whiteSpace: 'nowrap', letterSpacing: '0.05em' }}>
                {coaches.length === 1 ? t('coaches.coaches_found_one') : t('coaches.coaches_found', { count: coaches.length })}
              </Typography>
              <Box sx={{ height: '1px', flex: 1, bgcolor: 'rgba(255,255,255,0.06)' }} />
            </Box>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)', lg: 'repeat(4, 1fr)' },
                gap: { xs: 2.5, md: 3 },
              }}
            >
              {coaches.map((coach) => (
                <CoachCard key={coach._id} coach={coach} />
              ))}
            </Box>
          </>
        )}
      </Container>

      <LandingFooter />
    </Box>
  );
}
