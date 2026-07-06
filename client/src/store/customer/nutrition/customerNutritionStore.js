import { create } from 'zustand';
import API from '../../../services/auth.service.js';

const useCustomerNutritionStore = create((set) => ({
  nutritionLogs: [],
  nutritionPlan: null,
  isLoadingNutrition: false,
  isLoadingPlan: false,
  error: null,

  updateWorkoutLog: async (id, payload) => {
  try {
    const res = await API.patch(`/workout/logs/${id}`, payload);
    const updated = res.data.data;
    set((state) => ({
      workoutLogs: state.workoutLogs.map((log) =>
        log._id === id ? { ...log, ...updated } : log
      ),
    }));
    return updated;
  } catch (err) {
    const message = err?.response?.data?.message || 'Failed to update workout log';
    throw new Error(message, { cause: err });
  }
},

  fetchNutritionLogs: async () => {
    set({ isLoadingNutrition: true, error: null });
    try {
      const res = await API.get('/nutrition/logs');
      set({
        nutritionLogs: res.data.data?.docs || res.data.data || [],
        isLoadingNutrition: false,
      });
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch nutrition logs';
      set({ error: message, isLoadingNutrition: false });
    }
  },

  fetchNutritionPlan: async () => {
    set({ isLoadingPlan: true, error: null });
    try {
      const res = await API.get('/nutrition/plans');
      const plans = res.data.data?.docs || res.data.data || [];
      const activePlan = plans.find((p) => p.status === 'active') || plans[0] || null;
      set({ nutritionPlan: activePlan, isLoadingPlan: false });
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch nutrition plan';
      set({ error: message, isLoadingPlan: false });
    }
  },

  createNutritionLog: async (payload) => {
    try {
      const res = await API.post('/nutrition/logs', payload);
      return res.data.data;
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to create nutrition log';
      throw new Error(message, { cause: err });
    }
  },

  updateNutritionLog: async (id, payload) => {
    try {
      const res = await API.patch(`/nutrition/logs/${id}`, payload);
      const updated = res.data.data;
      set((state) => ({
        nutritionLogs: state.nutritionLogs.map((log) =>
          log._id === id ? { ...log, ...updated } : log
        ),
      }));
      return updated;
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to update nutrition log';
      throw new Error(message, { cause: err });
    }
  },

  deleteNutritionLog: async (id) => {
    try {
      await API.delete(`/nutrition/logs/${id}`);
      set((state) => ({
        nutritionLogs: state.nutritionLogs.filter((log) => log._id !== id),
      }));
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to delete nutrition log';
      throw new Error(message, { cause: err });
    }
  },
}));

export default useCustomerNutritionStore;