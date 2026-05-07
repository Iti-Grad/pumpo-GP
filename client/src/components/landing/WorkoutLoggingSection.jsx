import { Box, Typography, Container, Stack, Grid, Paper, LinearProgress } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

export default function WorkoutLoggingSection() {
  return (
    <Box sx={{ py: { xs: 10, md: 15 }, bgcolor: '#0A0A0A', borderTop: '1px solid rgba(255,255,255,0.03)' }}>
      <Container maxWidth="lg">
        <Stack direction={{ xs: 'column-reverse', md: 'row' }} spacing={8} sx={{ alignItems: "center", gap: 3 }}>
          <Box sx={{ flex: 1, width: '100%' }}>
            <Paper sx={{
              p: 3,
              bgcolor: '#111',
              borderRadius: 6,
              border: '1px solid rgba(255,255,255,0.05)',
            }}>
              <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 900, color: 'white' }}>ACTIVE SESSION: PUSH DAY</Typography>
                <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 800 }}>65% COMPLETE</Typography>
              </Box>
              <LinearProgress variant="determinate" value={65} sx={{
                height: 6,
                borderRadius: 3,
                bgcolor: 'rgba(255,255,255,0.05)',
                mb: 4,
                '& .MuiLinearProgress-bar': { bgcolor: 'primary.main' }
              }} />

              <Stack spacing={2}>
                {[
                  { name: 'Bench Press', sets: '3/4', weight: '100kg', done: true },
                  { name: 'Incline DB Press', sets: '2/3', weight: '32kg', done: false },
                  { name: 'Lateral Raises', sets: '0/3', weight: '12kg', done: false }
                ].map((ex) => (
                  <Box key={ex.name} sx={{
                    p: 2,
                    borderRadius: 3,
                    bgcolor: ex.done ? 'rgba(198, 241, 53, 0.05)' : 'rgba(255,255,255,0.02)',
                    border: '1px solid',
                    borderColor: ex.done ? 'rgba(198, 241, 53, 0.1)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <Stack direction="row" spacing={2} sx={{ alignItems: "center", gap: 2 }}>
                      <CheckCircleIcon sx={{ color: ex.done ? 'primary.main' : 'rgba(255,255,255,0.1)' }} />
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 800, color: 'white' }}>{ex.name}</Typography>
                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)' }}>{ex.sets} SETS • {ex.weight}</Typography>
                      </Box>
                    </Stack>
                  </Box>
                ))}
              </Stack>

              <Box sx={{ mt: 4, pt: 3, borderTop: '1px solid rgba(255,255,255,0.05)', textAlign: 'center' }}>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', display: 'block', mb: 1 }}>SESSION VOLUME</Typography>
                <Typography variant="h4" sx={{ fontWeight: 900, color: 'primary.main' }}>8,450 KG</Typography>
              </Box>
            </Paper>
          </Box>

          <Box sx={{ flex: 1 }}>
            <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 900, letterSpacing: 3 }}>
              REAL-TIME LOGGING
            </Typography>
            <Typography variant="h2" sx={{ fontWeight: 900, mt: 2, mb: 4, textTransform: 'uppercase', lineHeight: 1 }}>
              PRESCRIPTION <br /> VS <Box component="span" sx={{ color: 'primary.main' }}>REALITY</Box>
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)', mb: 5, fontSize: '1.1rem', lineHeight: 1.8 }}>
              Don't just train—measure. Our platform bridges the gap between your workout plan and your actual execution. Log every set in real-time with Optimistic UI updates. Our system automatically calculates Total Work Volume:
              <Box component="code" sx={{ display: 'block', mt: 3, p: 2, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: 2, color: 'primary.main', fontSize: '1.2rem', fontFamily: 'monospace' }}>
                V = Σ (sets × reps × weight)
              </Box>
            </Typography>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}
