import { Box, Typography, Container, Stack, Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { motion } from 'framer-motion';

const MotionBox = motion(Box);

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
        border: '1px solid rgba(198, 241, 53, 0.1)',
        boxShadow: '0 0 40px rgba(198, 241, 53, 0.08), inset 0 0 60px rgba(198, 241, 53, 0.3)',
        transition: 'border-color 0.3s, box-shadow 0.3s',
        '&:hover': {
          borderColor: 'rgba(198, 241, 53, 0.3)',
          boxShadow: '0 0 60px rgba(198, 241, 53, 0.15), inset 0 0 80px rgba(198, 241, 53, 0.05)',
        }
      }}>

        {/* Headline */}
        <MotionBox
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
        >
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
        </MotionBox>

        {/* Subtitle */}
        <MotionBox
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.4, 0, 0.2, 1] }}
        >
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
        </MotionBox>

        {/* Buttons */}
        <MotionBox
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, delay: 0.3, ease: [0.4, 0, 0.2, 1] }}
        >
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'center', alignItems: 'center', gap: 4 }}>

            {/* GET STARTED Button + Pulse Ring */}
            <Box sx={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>

              {/* Pulse Ring 1 */}
              <MotionBox
                animate={{ scale: [1, 1.5, 1.5], opacity: [0.5, 0, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                sx={{
                  position: 'absolute',
                  inset: -8,
                  borderRadius: 10,
                  border: '2px solid rgba(198, 241, 53, 0.5)',
                  pointerEvents: 'none',
                }}
              />

              {/* Pulse Ring 2 — delayed */}
              <MotionBox
                animate={{ scale: [1, 1.5, 1.5], opacity: [0.3, 0, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeOut', delay: 0.5 }}
                sx={{
                  position: 'absolute',
                  inset: -8,
                  borderRadius: 10,
                  border: '2px solid rgba(198, 241, 53, 0.3)',
                  pointerEvents: 'none',
                }}
              />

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
                  position: 'relative',
                  zIndex: 1,
                  '&:hover': { bgcolor: 'white' }
                }}
              >
                GET STARTED NOW
              </Button>
            </Box>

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
        </MotionBox>

        {/* Decorative Glow */}
        <Box sx={{
          position: 'absolute',
          bottom: -50, right: -50,
          width: 300, height: 300,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(198, 241, 53, 0.1) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />

      </Box>
    </Container>
  );
}