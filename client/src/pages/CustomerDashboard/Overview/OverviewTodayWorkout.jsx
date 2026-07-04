import { Box, Typography, Skeleton, Chip } from '@mui/material';
import { FitnessCenter as FitnessCenterIcon } from '@mui/icons-material';
import { getAccentColor, getLimeAlpha, getGlowStripe, FONT } from '../../../theme/glowStripe';
import SectionLabel from '../../../components/ui/SectionLabel';

const OverviewTodayWorkout = ({ todayWorkout, isLoading, isDark }) => {
  const accent = getAccentColor(isDark);

  if (isLoading) {
    return <Skeleton variant="rounded" height={200} sx={{ bgcolor: getLimeAlpha(isDark, 0.05), borderRadius: 3, width: '100%' }} />;
  }

  return (
    <Box sx={{ width: '100%', ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3, bgcolor: 'background.paper', p: 2.5, display: 'flex', flexDirection: 'column', '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) }, transition: 'border-color 0.3s' }}>
      <SectionLabel>Scheduled Today</SectionLabel>
      {todayWorkout ? (
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.5rem', letterSpacing: 1, textTransform: 'uppercase', color: 'text.primary', lineHeight: 1.1, mb: 1.5 }}>
            {todayWorkout.exercises?.[0]?.exerciseName || 'Workout Session'}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Chip
              label={`${todayWorkout.exercises?.length ?? 0} EXERCISES`}
              size="small"
              sx={{ bgcolor: getLimeAlpha(isDark, 0.08), color: accent, fontFamily: FONT, fontWeight: 700, fontSize: '0.65rem', letterSpacing: 1 }}
            />
          </Box>
        </Box>
      ) : (
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', py: 2 }}>
          <FitnessCenterIcon sx={{ fontSize: '2rem', color: 'text.disabled', mb: 1 }} />
          <Typography sx={{ color: 'text.disabled', fontSize: '0.85rem', fontFamily: FONT }}>
            No workout logged today
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default OverviewTodayWorkout;
