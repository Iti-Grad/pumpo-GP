import { Box, Typography, Button, Stack, Container } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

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
          <Box sx={{
            display: 'inline-block',
            px: 2,
            py: 0.8,
            bgcolor: 'rgba(198, 241, 53, 0.1)',
            borderRadius: 1,
            border: '1px solid rgba(198, 241, 53, 0.3)',
            mb: 4
          }}>
            <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 900, letterSpacing: 3, fontSize: '0.7rem' }}>
              REVOLUTIONIZING HUMAN PERFORMANCE
            </Typography>
          </Box>
          <Typography variant="h1" sx={{
            fontSize: { xs: '3.5rem', sm: '5.5rem', md: '7rem', lg: '8.5rem' },
            fontWeight: 900,
            lineHeight: { xs: 0.95, md: 0.85 },
            mb: 4,
            textTransform: 'uppercase',
            fontStyle: 'italic',
            letterSpacing: { xs: '-1px', md: '-4px' }
          }}>
            UNLEASH <br />
            <Box component="span" sx={{ color: 'primary.main' }}>ELITE</Box> POWER
          </Typography>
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
        </Box>
      </Container>

      {/* Dynamic Scroll Indicator */}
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
            top: 0,
            left: 0,
            width: '100%',
            height: '40%',
            bgcolor: 'primary.main',
            animation: 'scroll-flow 2.5s infinite linear'
          }
        }} />
      </Box>

      <style>{`
        @keyframes scroll-flow {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(250%); }
        }
      `}</style>
    </Box>
  );
}
