import { Box, Typography, Skeleton } from '@mui/material';
import { FitnessCenter as FitnessCenterIcon, Restaurant as RestaurantIcon } from '@mui/icons-material';
import { getAccentColor, getLimeAlpha, getGlowStripe, FONT } from '../../../theme/glowStripe';
import SectionLabel from '../../../components/ui/SectionLabel';

const OverviewRecentFlow = ({ workoutLogs, nutritionLogs, isLoading, isDark }) => {
  const accent = getAccentColor(isDark);

  const items = [
    ...workoutLogs.slice(0, 2).map((log) => ({
      id: log._id,
      label: log.exercises?.[0]?.exerciseName || 'Workout Session',
      sub: log.createdAt ? new Date(log.createdAt).toLocaleDateString() : '—',
      icon: <FitnessCenterIcon sx={{ fontSize: '1rem' }} />,
    })),
    ...nutritionLogs.slice(0, 1).map((log) => ({
      id: log._id,
      label: log.meals?.[0]?.mealName || 'Meal Logged',
      sub: `${log.totalDailyCalories ?? 0} kcal`,
      icon: <RestaurantIcon sx={{ fontSize: '1rem' }} />,
    })),
  ].slice(0, 3);

  if (isLoading) {
    return <Skeleton variant="rounded" height={200} sx={{ bgcolor: getLimeAlpha(isDark, 0.05), borderRadius: 3, width: '100%' }} />;
  }

  return (
    <Box sx={{ width: '100%', ...getGlowStripe(isDark), border: '1px solid', borderColor: 'divider', borderRadius: 3, bgcolor: 'background.paper', p: 2.5, display: 'flex', flexDirection: 'column', '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) }, transition: 'border-color 0.3s' }}>
      <SectionLabel>Recent Flow</SectionLabel>
      {items.length > 0 ? (
        <Box sx={{ flex: 1 }}>
          {items.map((item) => (
            <Box key={item.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1.2, borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { borderBottom: 'none' } }}>
              <Box sx={{ width: 36, height: 36, borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.08), display: 'flex', alignItems: 'center', justifyContent: 'center', color: accent, flexShrink: 0 }}>
                {item.icon}
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.8rem', letterSpacing: 0.5, color: 'text.primary', textTransform: 'uppercase', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {item.label}
                </Typography>
                <Typography sx={{ fontSize: '0.7rem', color: 'text.disabled', fontFamily: FONT }}>
                  {item.sub}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      ) : (
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', py: 2 }}>
          <Typography sx={{ color: 'text.disabled', fontSize: '0.85rem', fontFamily: FONT }}>
            No recent activity
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default OverviewRecentFlow;
