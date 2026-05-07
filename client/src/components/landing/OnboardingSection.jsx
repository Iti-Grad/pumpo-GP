import { Box, Typography, Container, Stack, Step, Stepper, StepLabel, Paper } from '@mui/material';

export default function OnboardingSection() {
  const steps = ['Identity (Required)', 'Health Profile (Skippable)', 'AI Plan Generation'];

  return (
    <Box sx={{ py: { xs: 10, md: 15 }, bgcolor: '#0A0A0A' }}>
      <Container maxWidth="lg">
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={8} sx={{ alignItems: "center", gap: 3 }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 900, letterSpacing: 3 }}>
              SEAMLESS ENTRY
            </Typography>
            <Typography variant="h2" sx={{ fontWeight: 900, mt: 2, mb: 4, textTransform: 'uppercase', lineHeight: 1 }}>
              FRICTIONLESS <br /> <Box component="span" sx={{ color: 'primary.main' }}>ONBOARDING</Box>
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)', mb: 5, fontSize: '1.1rem', lineHeight: 1.8 }}>
              We've optimized the entry point. Start with your identity, and optionally provide your health metrics. Our backend Math Engine uses the Mifflin-St Jeor Equation to instantly calculate your BMR and TDEE, laying the foundation for your evolution.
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
          </Box>

          <Box sx={{ flex: 1, position: 'relative', width: '100%' }}>
            <Paper sx={{
              p: 4,
              bgcolor: '#111',
              borderRadius: 6,
              border: '1px solid rgba(255,255,255,0.05)',
              transform: { xs: 'none', md: 'perspective(1000px) rotateY(-10deg)' },
              boxShadow: '20px 20px 60px rgba(0,0,0,0.5)',
              mx: { xs: 2, md: 0 }
            }}>
              <Typography variant="h6" sx={{ color: 'primary.main', mb: 3, fontWeight: 900 }}>MATH ENGINE OUTPUT</Typography>
              <Stack spacing={3}>
                {[
                  { label: 'BMR (Basal Metabolic Rate)', value: '1,845 kcal' },
                  { label: 'TDEE (Total Daily Energy Expenditure)', value: '2,450 kcal' },
                  { label: 'Daily Calorie Target', value: '2,100 kcal' }
                ].map((stat) => (
                  <Box key={stat.label} sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.03)', borderRadius: 2 }}>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', display: 'block', mb: 1 }}>{stat.label}</Typography>
                    <Typography variant="h5" sx={{ fontWeight: 900, color: 'white' }}>{stat.value}</Typography>
                  </Box>
                ))}
              </Stack>
            </Paper>

            {/* Glow Effect */}
            <Box sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '100%',
              height: '100%',
              bgcolor: 'primary.main',
              filter: 'blur(100px)',
              opacity: 0.05,
              zIndex: -1
            }} />
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}
