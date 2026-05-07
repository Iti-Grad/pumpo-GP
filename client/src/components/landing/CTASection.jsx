import { Box, Typography, Container, Stack, Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

export default function CTASection() {
  return (
    <Container maxWidth="lg" sx={{ py: 10 }}>
      <Box sx={{
        position: 'relative',
        borderRadius: { xs: 6, md: 10 },
        overflow: 'hidden',
        textAlign: 'center',
        p: { xs: 6, md: 12 },
        background: 'linear-gradient(to bottom, rgba(10,10,10,0.4), rgba(10,10,10,0.8)), url("https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=2069&auto=format&fit=crop") center/cover no-repeat',
      }}>
        <Typography variant="h2" sx={{
          color: 'white',
          fontWeight: 900,
          mb: 4,
          textTransform: 'uppercase',
          fontStyle: 'italic',
          fontSize: { xs: '2.5rem', md: '5rem' },
          lineHeight: 0.9,
          letterSpacing: -1
        }}>
          READY TO <br />
          <Box component="span" sx={{ color: 'primary.main' }}>LEVEL UP?</Box>
        </Typography>
        <Typography variant="h6" sx={{
          color: 'rgba(255,255,255,0.7)',
          mb: 6,
          maxWidth: 600,
          mx: 'auto',
          fontWeight: 500,
          lineHeight: 1.6,
          fontSize: { xs: '1rem', md: '1.2rem' }
        }}>
          Join thousands of athletes who are transforming their bodies with Pumpo AI coaching. Start your 14-day free trial today.
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: "center", alignItems: "center", gap: 4 }} >
          <Button
            component={RouterLink}
            to="/register"
            variant="contained"
            sx={{
              bgcolor: 'primary.main',
              color: 'black',
              px: 6,
              py: 2,
              borderRadius: 10,
              fontWeight: 900,
              fontSize: '1rem',
              '&:hover': { bgcolor: 'white' }
            }}
          >
            GET STARTED NOW
          </Button>
          <Button
            variant="outlined"
            sx={{
              borderColor: 'rgba(255,255,255,0.3)',
              color: 'white',
              px: 6,
              py: 2,
              borderRadius: 10,
              borderWidth: 2,
              fontWeight: 900,
              fontSize: '1rem',
              '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.1)', borderWidth: 2 }
            }}
          >
            VIEW PROGRAMS
          </Button>
        </Stack>

        {/* Subtle Decorative Element */}
        <Box
          sx={{
            position: 'absolute',
            bottom: -50,
            right: -50,
            width: 300,
            height: 300,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(198, 241, 53, 0.1) 0%, transparent 70%)',
            pointerEvents: 'none'
          }}
        />
      </Box>
    </Container>
  );
}
