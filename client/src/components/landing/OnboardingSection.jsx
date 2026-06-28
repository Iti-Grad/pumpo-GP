import { Box, Typography, Container, Stack, Paper } from '@mui/material';
import { motion } from 'framer-motion';
import { useLanguage } from '../../context/LanguageContext';

const MotionBox = motion.create(Box);

export default function OnboardingSection() {
  const { t, isRTL } = useLanguage();

  const steps = [
    t('landing.onboarding.step_1'),
    t('landing.onboarding.step_2'),
    t('landing.onboarding.step_3'),
  ];

  const mathStats = [
    { label: t('landing.onboarding.bmr_label'), value: '1,845 kcal' },
    { label: t('landing.onboarding.tdee_label'), value: '2,450 kcal' },
    { label: t('landing.onboarding.calorie_label'), value: '2,100 kcal' },
  ];

  return (
    <Box dir={isRTL ? 'rtl' : 'ltr'} sx={{ py: { xs: 10, md: 15 }, bgcolor: '#0A0A0A' }}>
      <Container maxWidth="lg">
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          sx={{ alignItems: 'center', gap: { xs: 6, md: 12 } }}
        >

          {/* Text */}
          <MotionBox
            sx={{ flex: 1, textAlign: isRTL ? 'right' : 'left' }}
            initial={{ opacity: 0, x: isRTL ? 60 : -60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
          >
            <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 900, letterSpacing: 3, display: 'block' }}>
              {t('landing.onboarding.overline')}
            </Typography>
            <Typography variant="h2" sx={{ fontWeight: 900, mt: 2, mb: 4, textTransform: 'uppercase', lineHeight: 1 }}>
              {t('landing.onboarding.headline_1')} <br />
              <Box component="span" sx={{ color: 'primary.main' }}>{t('landing.onboarding.headline_2')}</Box>
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)', mb: 5, fontSize: '1.1rem', lineHeight: 1.8 }}>
              {t('landing.onboarding.desc')}
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {steps.map((label, i) => {
                const done = i < 1;
                const active = i === 1;
                return (
                  <Box key={label} sx={{ display: 'flex', alignItems: 'stretch'}}>
                    {/* Track: circle + connector line */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mx: 0 }}>
                      <Box sx={{
                        width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 900, fontSize: '12px',
                        bgcolor: done || active ? 'primary.main' : 'rgba(255,255,255,0.08)',
                        color: done || active ? '#000' : 'rgba(255,255,255,0.35)',
                        border: done || active ? 'none' : '1px solid rgba(255,255,255,0.2)',
                      }}>
                        {i + 1}
                      </Box>
                      {i < steps.length - 1 && (
                        <Box sx={{ width: '1px', flex: 1, minHeight: 24, bgcolor: 'rgba(255,255,255,0.12)', my: 0.5 }} />
                      )}
                    </Box>
                    {/* Label */}
                    <Box sx={{
                      pb: i < steps.length - 1 ? 3 : 0,
                      pt: '5px',
                      ml: isRTL ? 0 : 2,
                      mr: isRTL ? 2 : 0,
                    }}>
                      <Typography sx={{
                        color: active ? 'white' : done ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.4)',
                        fontWeight: active ? 800 : 600,
                        lineHeight: 1.5,
                      }}>
                        {label}
                      </Typography>
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </MotionBox>

          {/* Math Engine Card */}
          <MotionBox
            sx={{ flex: 1, position: 'relative', width: '100%', textAlign: isRTL ? 'right' : 'left' }}
            initial={{ opacity: 0, x: isRTL ? -60 : 60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
          >
            <Paper sx={{
              p: 4,
              bgcolor: '#111',
              borderRadius: 6,
              border: '1px solid rgba(198, 241, 53, 0.1)',
              boxShadow: '20px 20px 60px rgba(0,0,0,0.5), 0 0 30px rgba(198, 241, 53, 0.3)',
              transform: { xs: 'none', md: isRTL ? 'perspective(1000px) rotateY(10deg)' : 'perspective(1000px) rotateY(-10deg)' },
              mx: { xs: 2, md: 0 },
              transition: 'border-color 0.3s, box-shadow 0.3s',
            }}>
              <Typography variant="h6" sx={{ color: 'primary.main', mb: 3, fontWeight: 900 }}>
                {t('landing.onboarding.math_engine_title')}
              </Typography>
              <Stack spacing={3}>
                {mathStats.map((stat, i) => (
                  <MotionBox
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.4 + i * 0.1 }}
                    sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.03)', borderRadius: 2 }}
                  >
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', display: 'block', mb: 1 }}>
                      {stat.label}
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 900, color: 'white' }}>
                      {stat.value}
                    </Typography>
                  </MotionBox>
                ))}
              </Stack>
            </Paper>

            <Box sx={{
              position: 'absolute',
              top: '50%', left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '100%', height: '100%',
              bgcolor: 'primary.main',
              filter: 'blur(100px)',
              opacity: 0.05,
              zIndex: -1
            }} />
          </MotionBox>

        </Stack>
      </Container>
    </Box>
  );
}