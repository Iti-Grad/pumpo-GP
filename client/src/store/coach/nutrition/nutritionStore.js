import { create } from 'zustand';
import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
  withCredentials: true,
});

const useNutritionStore = create((set) => ({
  // state
  nutritionLogs: [],
  nutritionPlans: [],
  selectedLog: null,
  selectedPlan: null,
  pagination: null,
  plansPagination: null,
  isLoadingLogs: false,
  isLoadingPlans: false,
  error: null,

  // ── Logs ──

  // GET /api/v1/nutrition/logs
  fetchNutritionLogs: async ({ userId = '', page = 1, limit = 10 } = {}) => {
    set({ isLoadingLogs: true, error: null });
    try {
      const res = await API.get('/nutrition/logs', { params: { userId, page, limit } });
      set({
        nutritionLogs: res.data.data.docs || res.data.data,
        pagination: {
          totalDocs: res.data.data.totalDocs,
          totalPages: res.data.data.totalPages,
          page: res.data.data.page,
        },
        isLoadingLogs: false,
      });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch nutrition logs', isLoadingLogs: false });
    }
  },

  // GET /api/v1/nutrition/logs/:id
  fetchNutritionLogById: async (id) => {
    try {
      const res = await API.get(`/nutrition/logs/${id}`);
      set({ selectedLog: res.data.data });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch nutrition log' });
    }
  },

  // POST /api/v1/nutrition/logs
  createNutritionLog: async (data) => {
    try {
      const res = await API.post('/nutrition/logs', data);
      return res.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to create nutrition log';
      set({ error: message });
      throw new Error(message, { cause: err });
    }
  },

  // PATCH /api/v1/nutrition/logs/:id
  updateNutritionLog: async (id, data) => {
    try {
      const res = await API.patch(`/nutrition/logs/${id}`, data);
      set({ selectedLog: res.data.data });
      return res.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update nutrition log';
      set({ error: message });
      throw new Error(message, { cause: err });
    }
  },

  // DELETE /api/v1/nutrition/logs/:id
  deleteNutritionLog: async (id) => {
    try {
      await API.delete(`/nutrition/logs/${id}`);
      set((state) => ({ nutritionLogs: state.nutritionLogs.filter((log) => log._id !== id) }));
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to delete nutrition log';
      set({ error: message });
      throw new Error(message, { cause: err });
    }
  },

  // ── Plans ──

  // GET /api/v1/nutrition/plans
  fetchNutritionPlans: async ({ userId = '', page = 1, limit = 10 } = {}) => {
    set({ isLoadingPlans: true, error: null });
    try {
      const res = await API.get('/nutrition/plans', { params: { userId, page, limit } });
      set({
        nutritionPlans: res.data.data.docs || res.data.data,
        plansPagination: {
          totalDocs: res.data.data.totalDocs,
          totalPages: res.data.data.totalPages,
          page: res.data.data.page,
        },
        isLoadingPlans: false,
      });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch nutrition plans', isLoadingPlans: false });
    }
  },

  // GET /api/v1/nutrition/plans/:id
  fetchNutritionPlanById: async (id) => {
    try {
      const res = await API.get(`/nutrition/plans/${id}`);
      set({ selectedPlan: res.data.data });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch nutrition plan' });
    }
  },

  // POST /api/v1/nutrition/plans
  createNutritionPlan: async (data) => {
    try {
      const res = await API.post('/nutrition/plans', data);
      set((state) => ({ nutritionPlans: [res.data.data, ...state.nutritionPlans] }));
      return res.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to create nutrition plan';
      set({ error: message });
      throw new Error(message, { cause: err });
    }
  },

  // PATCH /api/v1/nutrition/plans/:id
  updateNutritionPlan: async (id, data) => {
    try {
      const res = await API.patch(`/nutrition/plans/${id}`, data);
      set((state) => ({
        nutritionPlans: state.nutritionPlans.map((p) => (p._id === id ? res.data.data : p)),
        selectedPlan: res.data.data,
      }));
      return res.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update nutrition plan';
      set({ error: message });
      throw new Error(message, { cause: err });
    }
  },

  // DELETE /api/v1/nutrition/plans/:id
  deleteNutritionPlan: async (id) => {
    try {
      await API.delete(`/nutrition/plans/${id}`);
      set((state) => ({ nutritionPlans: state.nutritionPlans.filter((p) => p._id !== id) }));
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to delete nutrition plan';
      set({ error: message });
      throw new Error(message, { cause: err });
    }
  },

  clearSelectedLog: () => set({ selectedLog: null }),
  clearSelectedPlan: () => set({ selectedPlan: null }),
  clearError: () => set({ error: null }),
}));

export default useNutritionStore;
