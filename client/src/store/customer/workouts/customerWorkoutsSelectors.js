import useCustomerWorkoutsStore from './customerWorkoutsStore';

export const useCustomerWorkoutLogs = () => useCustomerWorkoutsStore((state) => state.workoutLogs);
export const useIsLoadingCustomerWorkouts = () => useCustomerWorkoutsStore((state) => state.isLoadingWorkouts);
export const useCustomerWorkoutsError = () => useCustomerWorkoutsStore((state) => state.error);

export const useFetchWorkoutLogs = () => useCustomerWorkoutsStore((state) => state.fetchWorkoutLogs);
export const useCreateWorkoutLog = () => useCustomerWorkoutsStore((state) => state.createWorkoutLog);
export const useDeleteWorkoutLog = () => useCustomerWorkoutsStore((state) => state.deleteWorkoutLog);