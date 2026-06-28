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
  BoltOutlined as BoltIcon,
} from '@mui/icons-material';
import { useThemeMode } from '../../context/ThemeContext';
import { getAccentColor, getLimeAlpha, getGlowStripe } from '../../theme/glowStripe';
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

// Mock coach message — replace when backend endpoint is ready
const MOCK_COACH_MESSAGE = {
  text: 'Stay consistent this week. Focus on form over weight.',
  coach: 'Coach Sara',
};

// Calories donut ring using SVG
const CaloriesRing = ({ consumed, goal, isDark }) => {
  const radius = 54;
  const stroke = 8;
  const normalizedRadius = radius - stroke / 2;
  const circumference = 2 * Math.PI * normalizedRadius;
  const progress = goal > 0 ? Math.min(consumed / goal, 1) : 0;
  const strokeDashoffset = circumference - progress * circumference;
  const accent = getAccentColor(isDark);

  return (
    <Box sx={{ position: 'relative', width: 120, height: 120, mx: 'auto' }}>
      <svg width="120" height="120" viewBox="0 0 120 120">
        <circle
          cx="60"
          cy="60"
          r={normalizedRadius}
          fill="none"
          stroke={getLimeAlpha(isDark, 0.1)}
          strokeWidth={stroke}
        />
        <circle
          cx="60"
          cy="60"
          r={normalizedRadius}
          fill="none"
          stroke={accent}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform="rotate(-90 60 60)"
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Typography
          sx={{
            fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
            fontWeight: 900,
            fontSize: '1.4rem',
            color: 'text.primary',
            lineHeight: 1,
          }}
        >
          {consumed}
        </Typography>
        <Typography
          sx={{
            fontFamily: '"Barlow Condensed", sans-serif',
            fontWeight: 700,
            fontSize: '0.6rem',
            color: 'text.disabled',
            letterSpacing: 1.5,
            textTransform: 'uppercase',
          }}
        >
          kcal
        </Typography>
      </Box>
    </Box>
  );
};

// Macro progress bar
const MacroBar = ({ label, current, goal, color, isDark }) => (
  <Box sx={{ mb: 1.5 }}>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
      <Typography
        sx={{
          fontFamily: '"Barlow Condensed", sans-serif',
          fontWeight: 700,
          fontSize: '0.65rem',
          letterSpacing: 1.5,
          textTransform: 'uppercase',
          color: 'text.secondary',
        }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          fontFamily: '"Barlow Condensed", sans-serif',
          fontWeight: 700,
          fontSize: '0.65rem',
          color: 'text.secondary',
        }}
      >
        {current}g / {goal}g
      </Typography>
    </Box>
    <Box
      sx={{
        height: 4,
        borderRadius: 2,
        bgcolor: getLimeAlpha(isDark, 0.08),
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          height: '100%',
          width: `${goal > 0 ? Math.min((current / goal) * 100, 100) : 0}%`,
          bgcolor: color,
          borderRadius: 2,
          transition: 'width 0.6s ease',
        }}
      />
    </Box>
  </Box>
);

// Section label
const SectionLabel = ({ children }) => (
  <Typography
    sx={{
      fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
      fontWeight: 800,
      fontSize: '0.65rem',
      letterSpacing: 2.5,
      textTransform: 'uppercase',
      color: 'text.disabled',
      mb: 2,
    }}
  >
    {children}
  </Typography>
);

const CustomerOverview = () => {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';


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

  // Derive today's data
  const today = new Date().toDateString();

  const todayWorkout = workoutLogs.find(
    (log) => new Date(log.createdAt).toDateString() === today
  ) || workoutLogs[0] || null;

  const todayNutrition = nutritionLogs.find(
    (log) => new Date(log.createdAt).toDateString() === today
  ) || nutritionLogs[0] || null;

  const latestScore = scores[0] || null;

  const caloriesConsumed = todayNutrition?.totalCalories ?? 0;
  const caloriesGoal = todayNutrition?.targetCalories ?? 2500;
  const protein = { current: todayNutrition?.protein ?? 0, goal: todayNutrition?.targetProtein ?? 180 };
  const carbs = { current: todayNutrition?.carbs ?? 0, goal: todayNutrition?.targetCarbs ?? 300 };
  const fats = { current: todayNutrition?.fats ?? 0, goal: todayNutrition?.targetFats ?? 80 };

  // Recent flow — merge last 3 activities
  const recentFlow = [
    ...workoutLogs.slice(0, 2).map((log) => ({
      id: log._id,
      type: 'workout',
      label: log.exerciseName || 'Workout Session',
      sub: log.createdAt ? new Date(log.createdAt).toLocaleDateString() : '—',
      icon: <FitnessCenterIcon sx={{ fontSize: '1rem' }} />,
    })),
    ...nutritionLogs.slice(0, 1).map((log) => ({
      id: log._id,
      type: 'nutrition',
      label: log.mealName || 'Meal Logged',
      sub: `${log.totalCalories ?? 0} kcal`,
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
    '&:hover': { borderColor: getLimeAlpha(isDark, 0.2) },
    transition: 'border-color 0.3s',
  };

  const skeletonSx = { bgcolor: getLimeAlpha(isDark, 0.05), borderRadius: 3 };

  return (
    <Box>
      {/* ─── Header ─── */}
      <Box sx={{ mb: 3 }}>
        {isLoadingProfile ? (
          <Skeleton variant="text" width={240} height={36} sx={skeletonSx} />
        ) : (
          <Typography
            sx={{
              fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
              fontWeight: 900,
              fontSize: { xs: '1.6rem', md: '2rem' },
              letterSpacing: 2,
              textTransform: 'uppercase',
              color: 'text.primary',
            }}
          >
            COMMAND_CENTER
          </Typography>
        )}
        <Typography
          sx={{
            fontFamily: '"Barlow Condensed", "Cairo", sans-serif',
            fontSize: '0.85rem',
            color: 'text.secondary',
            mt: 0.5,
          }}
        >
          {isLoadingProfile
            ? '...'
            : `Good to see you, ${profile?.fullName?.split(' ')[0] || 'Athlete'}. Ready to break your limits?`}
        </Typography>
      </Box>

      <Grid container spacing={2.5}>
        {/* ─── Today's Workout ─── */}
        <Grid item xs={12} md={6}>
          {isLoadingWorkouts ? (
            <Skeleton variant="rounded" height={180} sx={skeletonSx} />
          ) : (
            <Box sx={cardSx}>
              <SectionLabel>Scheduled Today</SectionLabel>
              {todayWorkout ? (
                <>
                  <Typography
                    sx={{
                      fontFamily: '"Barlow Condensed", "Oswald", sans-serif',
                      fontWeight: 900,
                      fontSize: '1.6rem',
                      letterSpacing: 1.5,
                      textTransform: 'uppercase',
                      color: 'text.primary',
                      lineHeight: 1.1,
                      mb: 1,
                    }}
                  >
                    {todayWorkout.exerciseName || 'Workout Session'}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {todayWorkout.duration && (
                      <Chip
                        icon={<BoltIcon />}
                        label={`${todayWorkout.duration} MIN`}
                        size="small"
                        sx={{
                          bgcolor: getLimeAlpha(isDark, 0.08),
                          color: getAccentColor(isDark),
                          fontFamily: '"Barlow Condensed", sans-serif',
                          fontWeight: 700,
                          fontSize: '0.65rem',
                          letterSpacing: 1,
                        }}
                      />
                    )}
                    {todayWorkout.intensity && (
                      <Chip
                        label={todayWorkout.intensity.toUpperCase()}
                        size="small"
                        sx={{
                          bgcolor: getLimeAlpha(isDark, 0.08),
                          color: 'text.secondary',
                          fontFamily: '"Barlow Condensed", sans-serif',
                          fontWeight: 700,
                          fontSize: '0.65rem',
                          letterSpacing: 1,
                        }}
                      />
                    )}
                  </Box>
                </>
              ) : (
                <Typography sx={{ color: 'text.disabled', fontSize: '0.85rem' }}>
                  No workout logged today
                </Typography>
              )}
            </Box>
          )}
        </Grid>

        {/* ─── Fuel Status ─── */}
        <Grid item xs={12} md={6}>
          {isLoadingNutrition ? (
            <Skeleton variant="rounded" height={180} sx={skeletonSx} />
          ) : (
            <Box sx={cardSx}>
              <SectionLabel>Fuel Status</SectionLabel>
              <Box sx={{ display: 'flex', gap: 3, alignItems: 'center' }}>
                <CaloriesRing consumed={caloriesConsumed} goal={caloriesGoal} isDark={isDark} />
                <Box sx={{ flex: 1 }}>
                  <MacroBar label="Protein" current={protein.current} goal={protein.goal} color={getAccentColor(isDark)} isDark={isDark} />
                  <MacroBar label="Carbs" current={carbs.current} goal={carbs.goal} color="#38bdf8" isDark={isDark} />
                  <MacroBar label="Fats" current={fats.current} goal={fats.goal} color="rgba(255,255,255,0.4)" isDark={isDark} />
                  <Typography
                    sx={{
                      fontFamily: '"Barlow Condensed", sans-serif',
                      fontSize: '0.65rem',
                      color: 'text.disabled',
                      letterSpacing: 1,
                      mt: 1,
                    }}
                  >
                    DAILY GOAL — {caloriesGoal} KCAL
                  </Typography>
                </Box>
              </Box>
            </Box>
          )}
        </Grid>

        {/* ─── Coach Message ─── */}
        <Grid item xs={12} md={6}>
          <Box sx={cardSx}>
            <SectionLabel>Coach Message</SectionLabel>
            <Typography
              sx={{
                fontFamily: '"Barlow Condensed", "Cairo", sans-serif',
                fontSize: '0.95rem',
                color: 'text.primary',
                fontStyle: 'italic',
                lineHeight: 1.6,
                mb: 1,
              }}
            >
              "{MOCK_COACH_MESSAGE.text}"
            </Typography>
            <Typography
              sx={{
                fontFamily: '"Barlow Condensed", sans-serif',
                fontWeight: 700,
                fontSize: '0.65rem',
                letterSpacing: 2,
                textTransform: 'uppercase',
                color: getAccentColor(isDark),
              }}
            >
              — {MOCK_COACH_MESSAGE.coach}
            </Typography>
          </Box>
        </Grid>

        {/* ─── Recent Flow ─── */}
        <Grid item xs={12} md={6}>
          {isLoadingWorkouts || isLoadingNutrition ? (
            <Skeleton variant="rounded" height={160} sx={skeletonSx} />
          ) : (
            <Box sx={cardSx}>
              <SectionLabel>Recent Flow</SectionLabel>
              {recentFlow.length > 0 ? (
                recentFlow.map((item) => (
                  <Box
                    key={item.id}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                      py: 1,
                      borderBottom: '1px solid',
                      borderColor: 'divider',
                      '&:last-child': { borderBottom: 'none' },
                    }}
                  >
                    <Box
                      sx={{
                        width: 32,
                        height: 32,
                        borderRadius: 1.5,
                        bgcolor: getLimeAlpha(isDark, 0.08),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: getAccentColor(isDark),
                        flexShrink: 0,
                      }}
                    >
                      {item.icon}
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        sx={{
                          fontFamily: '"Barlow Condensed", sans-serif',
                          fontWeight: 700,
                          fontSize: '0.8rem',
                          letterSpacing: 0.5,
                          color: 'text.primary',
                          textTransform: 'uppercase',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {item.label}
                      </Typography>
                      <Typography sx={{ fontSize: '0.7rem', color: 'text.disabled' }}>
                        {item.sub}
                      </Typography>
                    </Box>
                  </Box>
                ))
              ) : (
                <Typography sx={{ color: 'text.disabled', fontSize: '0.85rem' }}>
                  No recent activity
                </Typography>
              )}
            </Box>
          )}
        </Grid>

        {/* ─── Latest Score ─── */}
        {!isLoadingScores && latestScore && (
          <Grid item xs={12}>
            <Box sx={cardSx}>
              <SectionLabel>Latest Performance Score</SectionLabel>
              <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                {latestScore.adherenceScore !== undefined && (
                  <Box>
                    <Typography
                      sx={{
                        fontFamily: '"Barlow Condensed", sans-serif',
                        fontWeight: 900,
                        fontSize: '2rem',
                        color: getAccentColor(isDark),
                        lineHeight: 1,
                      }}
                    >
                      {latestScore.adherenceScore}
                      <Typography component="span" sx={{ fontSize: '1rem', color: 'text.disabled', ml: 0.5 }}>
                        /100
                      </Typography>
                    </Typography>
                    <Typography sx={{ fontSize: '0.65rem', color: 'text.disabled', letterSpacing: 1.5, textTransform: 'uppercase' }}>
                      Adherence
                    </Typography>
                  </Box>
                )}
                {latestScore.feedback && (
                  <Box sx={{ flex: 1, minWidth: 200 }}>
                    <Typography sx={{ fontSize: '0.85rem', color: 'text.secondary', fontStyle: 'italic' }}>
                      "{latestScore.feedback}"
                    </Typography>
                  </Box>
                )}
              </Box>
            </Box>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default CustomerOverview;