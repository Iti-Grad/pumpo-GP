import { create } from 'zustand';
import API from '../../../services/auth.service.js';

const useCustomerWorkoutsStore = create((set) => ({
  workoutLogs: [],
  workoutPlan: null,
  isLoadingWorkouts: false,
  isLoadingPlan: false,
  error: null,

  fetchWorkoutLogs: async () => {
    set({ isLoadingWorkouts: true, error: null });
    try {
      const res = await API.get('/workout/logs');
      set({
        workoutLogs: res.data.data?.docs || res.data.data || [],
        isLoadingWorkouts: false,
      });
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch workout logs';
      set({ error: message, isLoadingWorkouts: false });
    }
  },

  fetchWorkoutPlan: async () => {
    set({ isLoadingPlan: true, error: null });
    try {
      // GET /api/v1/workout/plans — returns plans assigned to the logged-in customer
      const res = await API.get('/workout/plans');
      const plans = res.data.data?.docs || res.data.data || [];
      // Take the most recent active plan
      const activePlanHeader = plans.find((p) => p.status === 'active') || plans[0] || null;
      if (activePlanHeader) {
        const detailRes = await API.get(`/workout/plans/${activePlanHeader._id}`);
        set({ workoutPlan: detailRes.data.data, isLoadingPlan: false });
      } else {
        set({ workoutPlan: null, isLoadingPlan: false });
      }
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch workout plan';
      set({ error: message, isLoadingPlan: false });
    }
  },

  createWorkoutLog: async (payload) => {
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