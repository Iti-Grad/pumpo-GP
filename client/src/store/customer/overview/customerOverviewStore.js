import { create } from 'zustand';
import API from '../../../services/auth.service.js';

const useCustomerOverviewStore = create((set) => ({
  profile: null,
  workoutLogs: [],
  nutritionLogs: [],
  scores: [],
  isLoadingProfile: false,
  isLoadingWorkouts: false,
  isLoadingNutrition: false,
  isLoadingScores: false,
  error: null,

  fetchProfile: async () => {
    set({ isLoadingProfile: true, error: null });
    try {
      const res = await API.get('/users/profile');
      set({ profile: res.data.data, isLoadingProfile: false });
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch profile';
      set({ error: message, isLoadingProfile: false });
    }
  },

  fetchTodayWorkout: async () => {
    set({ isLoadingWorkouts: true, error: null });
    try {
      const res = await API.get('/workout/logs');
      set({ workoutLogs: res.data.data?.docs || res.data.data || [], isLoadingWorkouts: false });
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch workouts';
      set({ error: message, isLoadingWorkouts: false });
    }
  },

  fetchTodayNutrition: async () => {
    set({ isLoadingNutrition: true, error: null });
    try {
      const res = await API.get('/nutrition/logs');
      set({ nutritionLogs: res.data.data?.docs || res.data.data || [], isLoadingNutrition: false });
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch nutrition';
      set({ error: message, isLoadingNutrition: false });
    }
  },

  fetchScores: async () => {
    set({ isLoadingScores: true, error: null });
    try {
      const res = await API.get('/scores');
      set({ scores: res.data.data?.docs || res.data.data || [], isLoadingScores: false });
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch scores';
      set({ error: message, isLoadingScores: false });
    }
  },
}));

export default useCustomerOverviewStore;