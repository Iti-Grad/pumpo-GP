import { Box, Typography, Container, Stack, Paper, LinearProgress } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { motion, useInView } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';

const MotionBox = motion.create(Box);

function useCountUp(target, isInView, duration = 1500) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!isInView) return;
    let start = null;
    const step = (timestamp) => {
      if (!start) start = timestamp;
      const elapsed = timestamp - start;
      const current = Math.min(Math.round((elapsed / duration) * target), target);
      setCount(current);
      if (current < target) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [isInView, target, duration]);
  return count;
}

export default function WorkoutLoggingSection() {
  const { t, isRTL } = useLanguage();
  const volumeRef = useRef(null);
  const isInView = useInView(volumeRef, { once: true, margin: '-80px' });
  const count = useCountUp(8450, isInView);

  const exercises = [
    { name: 'Bench Press', sets: '3/4', weight: '100kg', done: true },
    { name: 'Incline DB Press', sets: '2/3', weight: '32kg', done: false },
    { name: 'Lateral Raises', sets: '0/3', weight: '12kg', done: false }
  ];

  return (
    <Box dir={isRTL ? 'rtl' : 'ltr'} sx={{ py: { xs: 10, md: 15 }, bgcolor: '#0A0A0A', borderTop: '1px solid rgba(255,255,255,0.03)' }}>
      <Container maxWidth="lg">
        <Stack
          direction={{ xs: 'column-reverse', md: isRTL ? 'row' : 'row' }}
          sx={{ alignItems: 'center', gap: { xs: 6, md: 12 } }}
        >

          {/* Left — Card */}
          <MotionBox
            sx={{ flex: 1, width: '100%' }}
            initial={{ opacity: 0, x: -60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
          >
            <Paper sx={{
              p: 3, bgcolor: '#111', borderRadius: 6,
              border: '1px solid rgba(198, 241, 53, 0.1)',
              boxShadow: '0 0 30px rgba(198, 241, 53, 0.3)',
              transition: 'border-color 0.3s, box-shadow 0.3s',
              '&:hover': { borderColor: 'rgba(198, 241, 53, 0.4)', boxShadow: '0 0 50px rgba(198, 241, 53, 0.15)' }
            }}>
              <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 900, color: 'white' }}>
                  {t('landing.workout_logging.session_title')}
                </Typography>
                <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 800 }}>
                  65% {t('landing.workout_logging.complete')}
                </Typography>
              </Box>

              <LinearProgress variant="determinate" value={65} sx={{
                height: 6, borderRadius: 3,
                bgcolor: 'rgba(255,255,255,0.05)', mb: 4,
                '& .MuiLinearProgress-bar': { bgcolor: 'primary.main' }
              }} />

              <Stack spacing={2}>
                {exercises.map((ex, i) => (
                  <MotionBox
                    key={ex.name}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.3 + i * 0.1 }}
                    sx={{
                      p: 2, borderRadius: 3,
                      bgcolor: ex.done ? 'rgba(198, 241, 53, 0.05)' : 'rgba(255,255,255,0.02)',
                      border: '1px solid',
                      borderColor: ex.done ? 'rgba(198, 241, 53, 0.1)' : 'transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                    }}
                  >
                    <Stack direction="row" spacing={2} sx={{ alignItems: 'center', gap: 2 }}>
                      <CheckCircleIcon sx={{ color: ex.done ? 'primary.main' : 'rgba(255,255,255,0.1)' }} />
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 800, color: 'white' }}>{ex.name}</Typography>
                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)' }}>{ex.sets} SETS • {ex.weight}</Typography>
                      </Box>
                    </Stack>
                  </MotionBox>
                ))}
              </Stack>

              <Box ref={volumeRef} sx={{ mt: 4, pt: 3, borderTop: '1px solid rgba(255,255,255,0.05)', textAlign: 'center' }}>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', display: 'block', mb: 1 }}>
                  {t('landing.workout_logging.session_volume')}
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 900, color: 'primary.main' }}>
                  {count.toLocaleString()} KG
                </Typography>
              </Box>
            </Paper>
          </MotionBox>

          {/* Right — Text */}
          <MotionBox
            sx={{ flex: 1 }}
            initial={{ opacity: 0, x: 60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
          >
            <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 900, letterSpacing: 3 }}>
              {t('landing.workout_logging.overline')}
            </Typography>
            <Typography variant="h2" sx={{ fontWeight: 900, mt: 2, mb: 4, textTransform: 'uppercase', lineHeight: 1 }}>
              {t('landing.workout_logging.headline_1')} <br />
              {t('landing.workout_logging.headline_2')}{' '}
              <Box component="span" sx={{ color: 'primary.main' }}>
                {t('landing.workout_logging.headline_3')}
              </Box>
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)', mb: 5, fontSize: '1.1rem', lineHeight: 1.8 }}>
              {t('landing.workout_logging.desc')}
              <Box component="code" sx={{ display: 'block', mt: 3, p: 2, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: 2, color: 'primary.main', fontSize: '1.2rem', fontFamily: 'monospace' }}>
                V = Σ (sets × reps × weight)
              </Box>
            </Typography>
          </MotionBox>

        </Stack>
      </Container>
    </Box>
  );
}