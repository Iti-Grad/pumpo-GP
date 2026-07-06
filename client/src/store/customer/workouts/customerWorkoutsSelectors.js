import useCustomerWorkoutsStore from './customerWorkoutsStore';

export const useCustomerWorkoutLogs = () =>
  useCustomerWorkoutsStore((state) => state.workoutLogs);

export const useCustomerWorkoutPlan = () =>
  useCustomerWorkoutsStore((state) => state.workoutPlan);

export const useIsLoadingCustomerWorkouts = () =>
  useCustomerWorkoutsStore((state) => state.isLoadingWorkouts);

export const useIsLoadingCustomerPlan = () =>
  useCustomerWorkoutsStore((state) => state.isLoadingPlan);

export const useCustomerWorkoutsError = () =>
  useCustomerWorkoutsStore((state) => state.error);

export const useFetchWorkoutLogs = () =>
  useCustomerWorkoutsStore((state) => state.fetchWorkoutLogs);

export const useFetchWorkoutPlan = () =>
  useCustomerWorkoutsStore((state) => state.fetchWorkoutPlan);

export const useCreateWorkoutLog = () =>
  useCustomerWorkoutsStore((state) => state.createWorkoutLog);

export const useDeleteWorkoutLog = () =>
  useCustomerWorkoutsStore((state) => state.deleteWorkoutLog);

export const useUpdateWorkoutLog = () => 
  useCustomerWorkoutsStore((s) => s.updateWorkoutLog);