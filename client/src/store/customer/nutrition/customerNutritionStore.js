import { create } from 'zustand';
import API from '../../../services/auth.service.js';

const useCustomerNutritionStore = create((set) => ({
  nutritionLogs: [],
  nutritionPlan: null,
  isLoadingNutrition: false,
  isLoadingPlan: false,
  error: null,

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
      // GET /api/v1/nutrition/plans — returns plans assigned to logged-in customer
      const res = await API.get('/nutrition/plans');
      const plans = res.data.data?.docs || res.data.data || [];
      // Take the most recent active plan
      const activePlanHeader = plans.find((p) => p.status === 'active') || plans[0] || null;
      if (activePlanHeader) {
        const detailRes = await API.get(`/nutrition/plans/${activePlanHeader._id}`);
        set({ nutritionPlan: detailRes.data.data, isLoadingPlan: false });
      } else {
        set({ nutritionPlan: null, isLoadingPlan: false });
      }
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