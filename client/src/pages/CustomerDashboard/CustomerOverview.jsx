import { useEffect } from 'react';
import { Box } from '@mui/material';
import { useThemeMode } from '../../context/ThemeContext';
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
import OverviewHeader       from './Overview/OverviewHeader';
import OverviewQuickStats   from './Overview/OverviewQuickStats';
import OverviewFuelStatus   from './Overview/OverviewFuelStatus';
import OverviewTodayWorkout from './Overview/OverviewTodayWorkout';
import OverviewCoachMessage from './Overview/OverviewCoachMessage';
import OverviewRecentFlow   from './Overview/OverviewRecentFlow';

const CustomerOverview = () => {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

  const profile       = useProfile();
  const workoutLogs   = useWorkoutLogs();
  const nutritionLogs = useNutritionLogs();
  const scores        = useScores();

  const isLoadingProfile   = useIsLoadingProfile();
  const isLoadingWorkouts  = useIsLoadingWorkouts();
  const isLoadingNutrition = useIsLoadingNutrition();
  const isLoadingScores    = useIsLoadingScores();

  const fetchProfile        = useFetchProfile();
  const fetchTodayWorkout   = useFetchTodayWorkout();
  const fetchTodayNutrition = useFetchTodayNutrition();
  const fetchScores         = useFetchScores();

  useEffect(() => {
    fetchProfile();
    fetchTodayWorkout();
    fetchTodayNutrition();
    fetchScores();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const today          = new Date().toDateString();
  const todayWorkout   = workoutLogs.find((l) => new Date(l.createdAt).toDateString() === today) || workoutLogs[0] || null;
  const todayNutrition = nutritionLogs.find((l) => new Date(l.createdAt).toDateString() === today) || nutritionLogs[0] || null;
  const latestScore    = scores[0] || null;

  return (
    <Box>
      <OverviewHeader
        profile={profile}
        isLoadingProfile={isLoadingProfile}
        isDark={isDark}
      />

      <OverviewQuickStats
        todayNutrition={todayNutrition}
        todayWorkout={todayWorkout}
        latestScore={latestScore}
        isLoadingNutrition={isLoadingNutrition}
        isLoadingWorkouts={isLoadingWorkouts}
        isLoadingScores={isLoadingScores}
        isDark={isDark}
      />

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <OverviewFuelStatus
          todayNutrition={todayNutrition}
          isLoading={isLoadingNutrition}
          isDark={isDark}
        />

        <OverviewTodayWorkout
          todayWorkout={todayWorkout}
          isLoading={isLoadingWorkouts}
          isDark={isDark}
        />

        <OverviewCoachMessage
          latestScore={latestScore}
          isLoading={isLoadingScores}
          isDark={isDark}
        />

        <OverviewRecentFlow
          workoutLogs={workoutLogs}
          nutritionLogs={nutritionLogs}
          isLoading={isLoadingWorkouts || isLoadingNutrition}
          isDark={isDark}
        />
      </Box>
    </Box>
  );
};

export default CustomerOverview;
