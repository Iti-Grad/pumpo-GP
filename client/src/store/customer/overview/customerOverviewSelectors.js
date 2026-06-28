import useCustomerOverviewStore from './customerOverviewStore';

export const useProfile = () => useCustomerOverviewStore((state) => state.profile);
export const useWorkoutLogs = () => useCustomerOverviewStore((state) => state.workoutLogs);
export const useNutritionLogs = () => useCustomerOverviewStore((state) => state.nutritionLogs);
export const useScores = () => useCustomerOverviewStore((state) => state.scores);

export const useIsLoadingProfile = () => useCustomerOverviewStore((state) => state.isLoadingProfile);
export const useIsLoadingWorkouts = () => useCustomerOverviewStore((state) => state.isLoadingWorkouts);
export const useIsLoadingNutrition = () => useCustomerOverviewStore((state) => state.isLoadingNutrition);
export const useIsLoadingScores = () => useCustomerOverviewStore((state) => state.isLoadingScores);
export const useIsUploadingAvatar = () => useCustomerOverviewStore((state) => state.isUploadingAvatar);

export const useOverviewError = () => useCustomerOverviewStore((state) => state.error);

export const useFetchProfile = () => useCustomerOverviewStore((state) => state.fetchProfile);
export const useFetchTodayWorkout = () => useCustomerOverviewStore((state) => state.fetchTodayWorkout);
export const useFetchTodayNutrition = () => useCustomerOverviewStore((state) => state.fetchTodayNutrition);
export const useFetchScores = () => useCustomerOverviewStore((state) => state.fetchScores);
export const useUpdateProfile = () => useCustomerOverviewStore((state) => state.updateProfile);
export const useUploadAvatar = () => useCustomerOverviewStore((state) => state.uploadAvatar);