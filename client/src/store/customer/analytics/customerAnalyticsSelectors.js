import useCustomerAnalyticsStore from './customerAnalyticsStore';
import useCustomerWorkoutsStore from '../workouts/customerWorkoutsStore';

export const useWorkoutAnalytics          = () => useCustomerAnalyticsStore((s) => s.workoutAnalytics);
export const useNutritionAnalytics        = () => useCustomerAnalyticsStore((s) => s.nutritionAnalytics);
export const useIsLoadingWorkoutAnalytics   = () => useCustomerAnalyticsStore((s) => s.isLoadingWorkoutAnalytics);
export const useIsLoadingNutritionAnalytics = () => useCustomerAnalyticsStore((s) => s.isLoadingNutritionAnalytics);
export const useFetchWorkoutAnalytics       = () => useCustomerAnalyticsStore((s) => s.fetchWorkoutAnalytics);
export const useFetchNutritionAnalytics     = () => useCustomerAnalyticsStore((s) => s.fetchNutritionAnalytics);

export const useUpdateWorkoutLog = () => useCustomerWorkoutsStore((s) => s.updateWorkoutLog);