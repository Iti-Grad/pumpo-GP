import { Box, Typography, Container } from '@mui/material';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

const MotionBox = motion(Box);

const stats = [
  { value: '100K+', label: 'ATHLETES', direction: { x: -150, y: 0 } },
  { value: '8M+', label: 'WORKOUTS', direction: { x: 0, y: 100 } },
  { value: '99%', label: 'SATISFACTION', direction: { x: 150, y: 0 } },
  { value: '4.9★', label: 'APP RATING', direction: { x: 0, y: -100 } },
];

export default function StatsSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <Box
      ref={ref}
      sx={{
        py: { xs: 10, md: 16 },
        bgcolor: '#0A0A0A',
        borderTop: '1px solid rgba(255,255,255,0.03)',
        borderBottom: '1px solid rgba(255,255,255,0.03)',
        overflow: 'hidden',
      }}
    >
      <Container maxWidth="lg">

        {/* Section label */}
        <MotionBox
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          sx={{ textAlign: 'center', mb: 10 }}
        >
          <Typography variant="caption" sx={{
            color: 'primary.main',
            fontWeight: 900,
            letterSpacing: 4,
            fontSize: '0.75rem'
          }}>
            THE NUMBERS SPEAK
          </Typography>
        </MotionBox>

        {/* Stats Grid */}
        <Box sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
          gap: { xs: 6, md: 4 },
        }}>
          {stats.map((stat, i) => (
            <MotionBox
              key={stat.label}
              initial={{ opacity: 0, x: stat.direction.x, y: stat.direction.y }}
              animate={isInView ? { opacity: 1, x: 0, y: 0 } : {}}
              transition={{
                duration: 0.6,
                delay: i * 0.1,
                ease: [0.2, 0, 0, 1.2],
              }}
              sx={{ textAlign: 'center' }}
            >
              {/* Big Number */}
              <Typography sx={{
                fontSize: { xs: '3.5rem', md: '5.5rem' },
                fontWeight: 900,
                fontStyle: 'italic',
                color: 'white',
                lineHeight: 1,
                letterSpacing: '-2px',
                fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
                // Lime green glow on the number
                textShadow: '0 0 40px rgba(198, 241, 53, 0.3)',
                transition: 'text-shadow 0.3s',
                '&:hover': {
                  textShadow: '0 0 60px rgba(198, 241, 53, 0.6)',
                  color: 'primary.main',
                }
              }}>
                {stat.value}
              </Typography>

              {/* Divider line */}
              <MotionBox
                initial={{ scaleX: 0 }}
                animate={isInView ? { scaleX: 1 } : {}}
                transition={{ duration: 0.5, delay: 0.3 + i * 0.1 }}
                sx={{
                  height: '2px',
                  bgcolor: 'primary.main',
                  mx: 'auto',
                  my: 2,
                  width: '40px',
                  transformOrigin: 'center',
                }}
              />

              {/* Label */}
              <Typography variant="caption" sx={{
                color: 'rgba(255,255,255,0.4)',
                fontWeight: 900,
                letterSpacing: 3,
                fontSize: '0.7rem',
              }}>
                {stat.label}
              </Typography>
            </MotionBox>
          ))}
        </Box>

      </Container>
    </Box>
  );
}