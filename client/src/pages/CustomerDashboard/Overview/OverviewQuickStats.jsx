import { Box, Typography } from '@mui/material';
import { getAccentColor, getLimeAlpha, getGlowStripe, FONT } from '../../../theme/glowStripe';

const OverviewQuickStats = ({
  todayNutrition,
  todayWorkout,
  latestScore,
  isLoadingNutrition,
  isLoadingWorkouts,
  isLoadingScores,
  isDark,
}) => {
  const accent = getAccentColor(isDark);
  const caloriesConsumed = todayNutrition?.totalDailyCalories ?? 0;
  const caloriesGoal     = todayNutrition?.targetCalories ?? 2500;

  const stats = [
    {
      label: 'Calories Today',
      value: isLoadingNutrition ? '—' : caloriesConsumed,
      sub: `/ ${caloriesGoal} kcal`,
      accent: false,
    },
    {
      label: "Today's Workout",
      value: isLoadingWorkouts ? '—' : (todayWorkout ? 'Done' : 'Pending'),
      sub: todayWorkout?.exercises?.[0]?.exerciseName || 'No session logged',
      accent: !!todayWorkout,
    },
    {
      label: 'Latest Score',
      value: isLoadingScores ? '—' : (latestScore?.adherenceScore ?? '—'),
      sub: latestScore ? '/ 100 adherence' : 'No score yet',
      accent: !!latestScore,
    },
  ];

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 2, mb: 3 }}>
      {stats.map((stat) => (
        <Box
          key={stat.label}
          sx={{
            ...getGlowStripe(isDark),
            border: '1px solid',
            borderColor: stat.accent ? getLimeAlpha(isDark, 0.25) : 'divider',
            borderRadius: 3,
            bgcolor: stat.accent ? getLimeAlpha(isDark, 0.04) : 'background.paper',
            p: 2,
            '&:hover': { borderColor: getLimeAlpha(isDark, 0.25) },
            transition: 'border-color 0.3s',
          }}
        >
          <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.8rem', color: stat.accent ? accent : 'text.primary', lineHeight: 1, mb: 0.3 }}>
            {stat.value}
          </Typography>
          <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.62rem', letterSpacing: 2, textTransform: 'uppercase', color: 'text.disabled', mb: 0.5 }}>
            {stat.label}
          </Typography>
          <Typography sx={{ fontFamily: FONT, fontSize: '0.72rem', color: 'text.secondary' }}>
            {stat.sub}
          </Typography>
        </Box>
      ))}
    </Box>
  );
};

export default OverviewQuickStats;
