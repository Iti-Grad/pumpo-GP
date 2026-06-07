import useWorkoutsStore from './workoutsStore';

export const useWorkoutLogs = () => useWorkoutsStore((state) => state.workoutLogs);
export const useSelectedWorkoutLog = () => useWorkoutsStore((state) => state.selectedLog);
export const useWorkoutsPagination = () => useWorkoutsStore((state) => state.pagination);
export const useIsLoadingWorkouts = () => useWorkoutsStore((state) => state.isLoadingLogs);
export const useWorkoutsError = () => useWorkoutsStore((state) => state.error);

export const useWorkoutsActions = () => useWorkoutsStore((state) => ({
  fetchWorkoutLogs: state.fetchWorkoutLogs,
  fetchWorkoutLogById: state.fetchWorkoutLogById,
  createWorkoutLog: state.createWorkoutLog,
  updateWorkoutLog: state.updateWorkoutLog,
  deleteWorkoutLog: state.deleteWorkoutLog,
  clearSelectedLog: state.clearSelectedLog,
  clearError: state.clearError,
}));