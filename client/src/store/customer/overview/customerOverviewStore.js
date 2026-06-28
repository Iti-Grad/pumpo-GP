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
  isUploadingAvatar: false,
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

  updateProfile: async (data) => {
    try {
      // Backend schema expects: fullName, phone, fitnessGoal
      const payload = {};
      if (data.fullName    !== undefined) payload.fullName    = data.fullName;
      if (data.phoneNumber !== undefined) payload.phone       = data.phoneNumber;
      if (data.phone       !== undefined) payload.phone       = data.phone;
      if (data.fitnessGoal !== undefined) payload.fitnessGoal = data.fitnessGoal;

      const res = await API.patch('/users/update-profile', payload);
      set((state) => ({
        profile: { ...state.profile, ...res.data.data },
      }));
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to update profile';
      throw new Error(message, { cause: err });
    }
  },

  uploadAvatar: async (file) => {
    set({ isUploadingAvatar: true });
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      // Correct endpoint: PATCH /api/v1/users/avatar
      const res = await API.patch('/users/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      set((state) => ({
        profile: { ...state.profile, avatar: res.data.data?.avatar },
        isUploadingAvatar: false,
      }));
      return res.data.data?.avatar;
    } catch (err) {
      set({ isUploadingAvatar: false });
      const message = err?.response?.data?.message || 'Failed to upload avatar';
      throw new Error(message, { cause: err });
    }
  },

  fetchTodayWorkout: async () => {
    set({ isLoadingWorkouts: true, error: null });
    try {
      const res = await API.get('/workout/logs');
      set({
        workoutLogs: res.data.data?.docs || res.data.data || [],
        isLoadingWorkouts: false,
      });
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch workouts';
      set({ error: message, isLoadingWorkouts: false });
    }
  },

  fetchTodayNutrition: async () => {
    set({ isLoadingNutrition: true, error: null });
    try {
      const res = await API.get('/nutrition/logs');
      set({
        nutritionLogs: res.data.data?.docs || res.data.data || [],
        isLoadingNutrition: false,
      });
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch nutrition';
      set({ error: message, isLoadingNutrition: false });
    }
  },

  fetchScores: async () => {
    set({ isLoadingScores: true, error: null });
    try {
      const res = await API.get('/scores');
      set({
        scores: res.data.data?.docs || res.data.data || [],
        isLoadingScores: false,
      });
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch scores';
      set({ error: message, isLoadingScores: false });
    }
  },
}));

export default useCustomerOverviewStore;