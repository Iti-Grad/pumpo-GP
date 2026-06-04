import { Box, Typography, Container, Stack, Step, Stepper, StepLabel, Paper } from '@mui/material';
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
          direction={{ xs: 'column', md: isRTL ? 'row' : 'row' }}
          sx={{ alignItems: 'center', gap: { xs: 6, md: 12 } }}
        >

          {/* Text */}
          <MotionBox
            sx={{ flex: 1 }}
            initial={{ opacity: 0, x: isRTL ? 60 : -60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
          >
            <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 900, letterSpacing: 3 }}>
              {t('landing.onboarding.overline')}
            </Typography>
            <Typography variant="h2" sx={{ fontWeight: 900, mt: 2, mb: 4, textTransform: 'uppercase', lineHeight: 1 }}>
              {t('landing.onboarding.headline_1')} <br />
              <Box component="span" sx={{ color: 'primary.main' }}>{t('landing.onboarding.headline_2')}</Box>
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)', mb: 5, fontSize: '1.1rem', lineHeight: 1.8 }}>
              {t('landing.onboarding.desc')}
            </Typography>

            <Stepper activeStep={1} orientation="vertical" sx={{
              '& .MuiStepIcon-root.Mui-active': { color: 'primary.main' },
              '& .MuiStepIcon-root.Mui-completed': { color: 'primary.main' },
              '& .MuiStepLabel-label': { color: 'rgba(255,255,255,0.7)', fontWeight: 700 },
              '& .MuiStepLabel-label.Mui-active': { color: 'white' },
            }}>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </MotionBox>

          {/* Math Engine Card */}
          <MotionBox
            sx={{ flex: 1, position: 'relative', width: '100%' }}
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