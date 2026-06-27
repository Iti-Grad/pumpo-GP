import { create } from 'zustand';
import API from '../../../services/auth.service.js';

const useCustomerWorkoutsStore = create((set) => ({
  workoutLogs: [],
  isLoadingWorkouts: false,
  error: null,

  fetchWorkoutLogs: async () => {
    set({ isLoadingWorkouts: true, error: null });
    try {
      const res = await API.get('/workout/logs');
      set({ workoutLogs: res.data.data?.docs || res.data.data || [], isLoadingWorkouts: false });
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch workout logs';
      set({ error: message, isLoadingWorkouts: false });
    }
  },

  createWorkoutLog: async (payload) => {
    // payload: { date, exercises: [{exerciseName, sets, reps, weight, notes}], overallNotes }
    try {
      const res = await API.post('/workout/logs', payload);
      return res.data.data;
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to create workout log';
      throw new Error(message, { cause: err });
    }
  },

  deleteWorkoutLog: async (id) => {
    try {
      await API.delete(`/workout/logs/${id}`);
      set((state) => ({
        workoutLogs: state.workoutLogs.filter((log) => log._id !== id),
      }));
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to delete workout log';
      throw new Error(message, { cause: err });
    }
  },
}));

export default useCustomerWorkoutsStore;