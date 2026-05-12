import { Box, Typography, Button, Stack, Container } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const MotionBox = motion(Box);

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: i * 0.15, ease: [0.4, 0, 0.2, 1] }
  })
};

// Glitch Text Component
function GlitchText({ children, sx }) {
  const [glitching, setGlitching] = useState(false);

  useEffect(() => {
    // Start glitch after page loads
    const t1 = setTimeout(() => setGlitching(true), 500);
    const t2 = setTimeout(() => setGlitching(false), 1800);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  return (
    <Box sx={{ position: 'relative', display: 'inline-block', ...sx }}>
      {/* Main text */}
      <Box
        component="span"
        sx={{
          position: 'relative',
          zIndex: 2,
          animation: glitching ? 'glitch-main 0.2s infinite' : 'none',
        }}
      >
        {children}
      </Box>

      {/* Glitch layer 1 — red/cyan shift */}
      {glitching && (
        <Box
          component="span"
          aria-hidden
          sx={{
            position: 'absolute',
            top: 0, left: 0,
            color: '#C6F135',
            zIndex: 1,
            animation: 'glitch-layer1 0.15s infinite',
            clipPath: 'polygon(0 20%, 100% 20%, 100% 40%, 0 40%)',
            opacity: 0.8,
          }}
        >
          {children}
        </Box>
      )}

      {/* Glitch layer 2 — offset */}
      {glitching && (
        <Box
          component="span"
          aria-hidden
          sx={{
            position: 'absolute',
            top: 0, left: 0,
            color: 'rgba(255,50,50,0.7)',
            zIndex: 1,
            animation: 'glitch-layer2 0.2s infinite',
            clipPath: 'polygon(0 60%, 100% 60%, 100% 80%, 0 80%)',
            opacity: 0.6,
          }}
        >
          {children}
        </Box>
      )}

      <style>{`
        @keyframes glitch-main {
          0%   { transform: translate(0); }
          20%  { transform: translate(-3px, 1px); }
          40%  { transform: translate(3px, -1px); }
          60%  { transform: translate(-2px, 2px); }
          80%  { transform: translate(2px, -2px); }
          100% { transform: translate(0); }
        }
        @keyframes glitch-layer1 {
          0%   { transform: translate(-4px, 0); }
          25%  { transform: translate(4px, -2px); }
          50%  { transform: translate(-2px, 1px); }
          75%  { transform: translate(3px, 0); }
          100% { transform: translate(-4px, 0); }
        }
        @keyframes glitch-layer2 {
          0%   { transform: translate(4px, 0); }
          25%  { transform: translate(-3px, 2px); }
          50%  { transform: translate(2px, -1px); }
          75%  { transform: translate(-4px, 0); }
          100% { transform: translate(4px, 0); }
        }
        @keyframes scroll-flow {
          0%   { transform: translateY(-100%); }
          100% { transform: translateY(250%); }
        }
      `}</style>
    </Box>
  );
}

export default function LandingHero() {
  return (
    <Box sx={{
      position: 'relative',
      height: { xs: 'auto', md: '100vh' },
      minHeight: { xs: '100vh', md: 800 },
      display: 'flex',
      alignItems: 'center',
      background: 'linear-gradient(to right, rgba(10,10,10,0.9) 10%, rgba(10,10,10,0.1)), url("https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop") center/cover no-repeat',
      pt: { xs: 12, md: 0 },
      pb: { xs: 10, md: 0 },
      overflow: 'hidden'
    }}>

      <Container maxWidth="lg">
        <Box sx={{ maxWidth: { xs: '100%', md: 850 }, textAlign: { xs: 'center', md: 'left' } }}>

          {/* Badge */}
          <MotionBox
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0}
            sx={{
              display: 'inline-block',
              px: 2, py: 0.8,
              bgcolor: 'rgba(198, 241, 53, 0.1)',
              borderRadius: 1,
              border: '1px solid rgba(198, 241, 53, 0.3)',
              mb: 4
            }}
          >
            <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 900, letterSpacing: 3, fontSize: '0.7rem' }}>
              REVOLUTIONIZING HUMAN PERFORMANCE
            </Typography>
          </MotionBox>

          {/* Headline with Glitch */}
          <MotionBox variants={fadeUp} initial="hidden" animate="visible" custom={1}>
            <Typography
              variant="h1"
              component="div"
              sx={{
                fontSize: { xs: '3.5rem', sm: '5.5rem', md: '7rem', lg: '8.5rem' },
                fontWeight: 900,
                lineHeight: { xs: 0.95, md: 0.85 },
                mb: 4,
                textTransform: 'uppercase',
                fontStyle: 'italic',
                letterSpacing: { xs: '-1px', md: '-4px' },
                color: 'white',
              }}
            >
              <GlitchText>UNLEASH</GlitchText>
              <br />
              <Box component="span" sx={{ color: 'primary.main' }}>
                <GlitchText sx={{ color: 'primary.main' }}>ELITE</GlitchText>
              </Box>
              {' '}
              <GlitchText>POWER</GlitchText>
            </Typography>
          </MotionBox>

          {/* Subtitle */}
          <MotionBox variants={fadeUp} initial="hidden" animate="visible" custom={2}>
            <Typography variant="h6" sx={{
              color: 'rgba(255,255,255,0.7)',
              mb: 6,
              maxWidth: 600,
              mx: { xs: 'auto', md: 0 },
              lineHeight: 1.6,
              fontWeight: 500,
              fontSize: { xs: '1rem', md: '1.2rem' }
            }}>
              Experience the fusion of artificial intelligence and athletic excellence. Our ecosystem optimizes your training, nutrition, and recovery with surgical precision.
            </Typography>
          </MotionBox>

          {/* Buttons */}
          <MotionBox variants={fadeUp} initial="hidden" animate="visible" custom={3}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: { xs: 'center', md: 'flex-start' }, gap: 4 }}>
              <Button
                component={RouterLink}
                to="/register"
                variant="contained"
                size="large"
                sx={{
                  bgcolor: 'primary.main',
                  color: 'black',
                  px: { xs: 4, md: 6 },
                  py: 2.5,
                  borderRadius: 10,
                  fontWeight: 900,
                  fontSize: '1.1rem',
                  '&:hover': { bgcolor: 'white' }
                }}
              >
                START EVOLVING
              </Button>
              <Button
                variant="outlined"
                size="large"
                sx={{
                  borderColor: 'rgba(255,255,255,0.3)',
                  color: 'white',
                  px: { xs: 4, md: 6 },
                  py: 2.5,
                  borderRadius: 10,
                  fontWeight: 900,
                  fontSize: '1.1rem',
                  borderWidth: 2,
                  '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.05)', borderWidth: 2 }
                }}
              >
                EXPLORE TECH
              </Button>
            </Stack>
          </MotionBox>

        </Box>
      </Container>

      {/* Scroll Indicator */}
      <Box sx={{
        position: 'absolute',
        bottom: 40,
        left: '50%',
        transform: 'translateX(-50%)',
        display: { xs: 'none', md: 'flex' },
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1,
        opacity: 0.4
      }}>
        <Typography variant="caption" sx={{ color: 'white', fontWeight: 900, letterSpacing: 2 }}>SCROLL</Typography>
        <Box sx={{
          width: 2,
          height: 60,
          bgcolor: 'rgba(255,255,255,0.1)',
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 2,
          '&::after': {
            content: '""',
            position: 'absolute',
            top: 0, left: 0,
            width: '100%',
            height: '40%',
            bgcolor: 'primary.main',
            animation: 'scroll-flow 2.5s infinite linear'
          }
        }} />
      </Box>

    </Box>
  );
}