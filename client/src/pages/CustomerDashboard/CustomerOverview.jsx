import { useEffect } from 'react';
import {
  Box,
  Grid,
  Typography,
  Skeleton,
  Chip,
} from '@mui/material';
import {
  FitnessCenter as FitnessCenterIcon,
  Restaurant as RestaurantIcon,
} from '@mui/icons-material';
import { useThemeMode } from '../../context/ThemeContext';
import { getAccentColor, getLimeAlpha, getGlowStripe, FONT } from '../../theme/glowStripe';
import SectionLabel from '../../components/ui/SectionLabel';
import {
  useProfile,
  useWorkoutLogs,
  useNutritionLogs,
  useScores,
  useIsLoadingProfile,
  useIsLoadingWorkouts,
  useIsLoadingNutrition,
  useIsLoadingScores,
  useFetchProfile,
  useFetchTodayWorkout,
  useFetchTodayNutrition,
  useFetchScores,
} from '../../store/customer/overview/customerOverviewSelectors';

const MOCK_COACH_MESSAGE = {
  text: 'Stay consistent this week. Focus on form over weight.',
  coach: 'Coach Sara',
};

const CaloriesRing = ({ consumed, goal, isDark }) => {
  const radius = 54;
  const stroke = 8;
  const normalizedRadius = radius - stroke / 2;
  const circumference = 2 * Math.PI * normalizedRadius;
  const progress = goal > 0 ? Math.min(consumed / goal, 1) : 0;
  const strokeDashoffset = circumference - progress * circumference;
  const accent = getAccentColor(isDark);

  return (
    <Box sx={{ position: 'relative', width: 120, height: 120, flexShrink: 0 }}>
      <svg width="120" height="120" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={normalizedRadius} fill="none" stroke={getLimeAlpha(isDark, 0.1)} strokeWidth={stroke} />
        <circle cx="60" cy="60" r={normalizedRadius} fill="none" stroke={accent} strokeWidth={stroke}
          strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
          strokeLinecap="round" transform="rotate(-90 60 60)"
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.4rem', color: 'text.primary', lineHeight: 1 }}>
          {consumed}
        </Typography>
        <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem', color: 'text.disabled', letterSpacing: 1.5, textTransform: 'uppercase' }}>
          kcal
        </Typography>
      </Box>
    </Box>
  );
};

const MacroBar = ({ label, current, goal, color, isDark }) => (
  <Box sx={{ mb: 1.5 }}>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
      <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.65rem', letterSpacing: 1.5, textTransform: 'uppercase', color: 'text.secondary' }}>
        {label}
      </Typography>
      <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.65rem', color: 'text.secondary' }}>
        {current}g / {goal}g
      </Typography>
    </Box>
    <Box sx={{ height: 4, borderRadius: 2, bgcolor: getLimeAlpha(isDark, 0.08), overflow: 'hidden' }}>
      <Box sx={{ height: '100%', width: `${goal > 0 ? Math.min((current / goal) * 100, 100) : 0}%`, bgcolor: color, borderRadius: 2, transition: 'width 0.6s ease' }} />
    </Box>
  </Box>
);

const LiveDot = ({ isDark }) => {
  const accent = getAccentColor(isDark);
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Box sx={{
        width: 7, height: 7, borderRadius: '50%',
        bgcolor: accent, boxShadow: `0 0 8px ${accent}`,
        animation: 'pulse 2s infinite',
        '@keyframes pulse': { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.4 } },
      }} />
      <Typography variant="caption" sx={{ fontWeight: 800, fontSize: '0.62rem', letterSpacing: 2, color: accent, fontFamily: FONT, textTransform: 'uppercase' }}>
        Live
      </Typography>
    </Box>
  );
};

const CustomerOverview = () => {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const accent = getAccentColor(isDark);

  const profile = useProfile();
  const workoutLogs = useWorkoutLogs();
  const nutritionLogs = useNutritionLogs();
  const scores = useScores();

  const isLoadingProfile = useIsLoadingProfile();
  const isLoadingWorkouts = useIsLoadingWorkouts();
  const isLoadingNutrition = useIsLoadingNutrition();
  const isLoadingScores = useIsLoadingScores();

  const fetchProfile = useFetchProfile();
  const fetchTodayWorkout = useFetchTodayWorkout();
  const fetchTodayNutrition = useFetchTodayNutrition();
  const fetchScores = useFetchScores();

  useEffect(() => {
    fetchProfile();
    fetchTodayWorkout();
    fetchTodayNutrition();
    fetchScores();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const today = new Date().toDateString();
  const todayWorkout = workoutLogs.find((log) => new Date(log.createdAt).toDateString() === today) || workoutLogs[0] || null;
  const todayNutrition = nutritionLogs.find((log) => new Date(log.createdAt).toDateString() === today) || nutritionLogs[0] || null;
  const latestScore = scores[0] || null;

  const caloriesConsumed = todayNutrition?.totalDailyCalories ?? 0;
  const caloriesGoal = todayNutrition?.targetCalories ?? 2500;
  const sumMacro = (log, field) => log?.meals?.reduce((a, m) => a + (m[field] || 0), 0) ?? 0;
  const protein = { current: sumMacro(todayNutrition, 'protein'), goal: todayNutrition?.targetProtein ?? 180 };
  const carbs   = { current: sumMacro(todayNutrition, 'carbs'),   goal: todayNutrition?.targetCarbs   ?? 300 };
  const fats    = { current: sumMacro(todayNutrition, 'fat'),     goal: todayNutrition?.targetFats    ?? 80  };

  const recentFlow = [
    ...workoutLogs.slice(0, 2).map((log) => ({
      id: log._id, type: 'workout',
      label: log.exercises?.[0]?.exerciseName || 'Workout Session',
      sub: log.createdAt ? new Date(log.createdAt).toLocaleDateString() : '—',
      icon: <FitnessCenterIcon sx={{ fontSize: '1rem' }} />,
    })),
    ...nutritionLogs.slice(0, 1).map((log) => ({
      id: log._id, type: 'nutrition',
      label: log.meals?.[0]?.mealName || 'Meal Logged',
      sub: `${log.totalDailyCalories ?? 0} kcal`,
      icon: <RestaurantIcon sx={{ fontSize: '1rem' }} />,
    })),
  ].slice(0, 3);

  const cardSx = {
    ...getGlowStripe(isDark),
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: 3,
    bgcolor: 'background.paper',
    p: 2.5,
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
    transition: 'border-color 0.3s',
  };

  const skeletonSx = { bgcolor: getLimeAlpha(isDark, 0.05), borderRadius: 3 };

  const quickStats = [
    {
      label: 'Calories Today',
      value: isLoadingNutrition ? '—' : caloriesConsumed,
      sub: `/ ${caloriesGoal} kcal`,
    },
    {
      label: "Today's Workout",
      value: isLoadingWorkouts ? '—' : (todayWorkout ? 'Done' : 'Pending'),
      sub: todayWorkout?.exercises?.[0]?.exerciseName || 'No session logged',
      accent: todayWorkout ? true : false,
    },
    {
      label: 'Latest Score',
      value: isLoadingScores ? '—' : (latestScore?.adherenceScore ?? '—'),
      sub: latestScore ? `/ 100 adherence` : 'No score yet',
      accent: !!latestScore,
    },
  ];

  return (
    <Box>
      {/* ─── Header ─── */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 4 }}>
        <Box>
          <SectionLabel>My Dashboard</SectionLabel>
          {isLoadingProfile ? (
            <Skeleton variant="text" width={260} height={44} sx={skeletonSx} />
          ) : (
            <Typography variant="h4" sx={{ fontFamily: FONT, fontWeight: 900, letterSpacing: -0.5, lineHeight: 1, color: 'text.primary' }}>
              {`Welcome, ${profile?.fullName?.split(' ')[0] || 'Athlete'}`}
            </Typography>
          )}
          <Typography sx={{ fontFamily: FONT, fontSize: '0.85rem', color: 'text.secondary', mt: 0.5 }}>
            Ready to break your limits today?
          </Typography>
        </Box>
        <LiveDot isDark={isDark} />
      </Box>

      {/* ─── Quick Stats ─── */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 2, mb: 3 }}>
        {quickStats.map((stat) => (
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

      <Grid container spacing={3}>
        {/* ─── Fuel Status ─── */}
        <Grid item xs={12}>
          {isLoadingNutrition ? (
            <Skeleton variant="rounded" height={200} sx={{ ...skeletonSx, width: '100%' }} />
          ) : (
            <Box sx={cardSx}>
              <SectionLabel>Fuel Status</SectionLabel>
              <Box sx={{ display: 'flex', gap: 3, alignItems: 'center', flex: 1 }}>
                <CaloriesRing consumed={caloriesConsumed} goal={caloriesGoal} isDark={isDark} />
                <Box sx={{ flex: 1 }}>
                  <MacroBar label="Protein" current={protein.current} goal={protein.goal} color={accent} isDark={isDark} />
                  <MacroBar label="Carbs"   current={carbs.current}   goal={carbs.goal}   color="#38bdf8" isDark={isDark} />
                  <MacroBar label="Fats"    current={fats.current}    goal={fats.goal}    color="rgba(255,255,255,0.4)" isDark={isDark} />
                  <Typography sx={{ fontFamily: FONT, fontSize: '0.65rem', color: 'text.disabled', letterSpacing: 1, mt: 1 }}>
                    DAILY GOAL — {caloriesGoal} KCAL
                  </Typography>
                </Box>
              </Box>
            </Box>
          )}
        </Grid>

        {/* ─── Today's Workout ─── */}
        <Grid item xs={12}>
          {isLoadingWorkouts ? (
            <Skeleton variant="rounded" height={200} sx={{ ...skeletonSx, width: '100%' }} />
          ) : (
            <Box sx={cardSx}>
              <SectionLabel>Scheduled Today</SectionLabel>
              {todayWorkout ? (
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <Typography sx={{ fontFamily: FONT, fontWeight: 900, fontSize: '1.5rem', letterSpacing: 1, textTransform: 'uppercase', color: 'text.primary', lineHeight: 1.1, mb: 1.5 }}>
                    {todayWorkout.exercises?.[0]?.exerciseName || 'Workout Session'}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    <Chip label={`${todayWorkout.exercises?.length ?? 0} EXERCISES`} size="small"
                      sx={{ bgcolor: getLimeAlpha(isDark, 0.08), color: accent, fontFamily: FONT, fontWeight: 700, fontSize: '0.65rem', letterSpacing: 1 }} />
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
          )}
        </Grid>

        {/* ─── Coach Message ─── */}
        <Grid item xs={12}>
          <Box sx={cardSx}>
            <SectionLabel>Coach Message</SectionLabel>
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <Typography sx={{ fontFamily: FONT, fontSize: '0.95rem', color: 'text.primary', fontStyle: 'italic', lineHeight: 1.7, mb: 1.5 }}>
                "{MOCK_COACH_MESSAGE.text}"
              </Typography>
              <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.65rem', letterSpacing: 2, textTransform: 'uppercase', color: accent }}>
                — {MOCK_COACH_MESSAGE.coach}
              </Typography>
              {latestScore?.feedback && (
                <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                  <Typography sx={{ fontFamily: FONT, fontWeight: 700, fontSize: '0.6rem', letterSpacing: 2, textTransform: 'uppercase', color: 'text.disabled', mb: 0.5 }}>
                    Coach Feedback
                  </Typography>
                  <Typography sx={{ fontSize: '0.82rem', color: 'text.secondary', fontStyle: 'italic' }}>
                    "{latestScore.feedback}"
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>
        </Grid>

        {/* ─── Recent Flow ─── */}
        <Grid item xs={12}>
          {isLoadingWorkouts || isLoadingNutrition ? (
            <Skeleton variant="rounded" height={200} sx={{ ...skeletonSx, width: '100%' }} />
          ) : (
            <Box sx={cardSx}>
              <SectionLabel>Recent Flow</SectionLabel>
              {recentFlow.length > 0 ? (
                <Box sx={{ flex: 1 }}>
                  {recentFlow.map((item) => (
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
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default CustomerOverview;
