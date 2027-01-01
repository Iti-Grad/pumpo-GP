import { create } from 'zustand';
import API from '../../../services/api';

const useWorkoutsStore = create((set) => ({
  // state
  workoutLogs: [],
  workoutPlans: [],
  selectedLog: null,
  pagination: null,
  plansPagination: null,
  isLoadingLogs: false,
  isLoadingPlans: false,
  error: null,

  // ── Logs ──

  // GET /api/v1/workout/logs
  fetchWorkoutLogs: async ({ userId = '', page = 1, limit = 10 } = {}) => {
    set({ isLoadingLogs: true, error: null });
    try {
      const res = await API.get('/workout/logs', { params: { userId, page, limit } });
      set({
        workoutLogs: res.data.data.docs || res.data.data,
        pagination: {
          totalDocs: res.data.data.totalDocs,
          totalPages: res.data.data.totalPages,
          page: res.data.data.page,
        },
        isLoadingLogs: false,
      });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch workout logs', isLoadingLogs: false });
    }
  },

  // GET /api/v1/workout/logs/:id
  fetchWorkoutLogById: async (id) => {
    try {
      const res = await API.get(`/workout/logs/${id}`);
      set({ selectedLog: res.data.data });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch workout log' });
    }
  },

  // POST /api/v1/workout/logs
  createWorkoutLog: async (data) => {
    try {
      const res = await API.post('/workout/logs', data);
      return res.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to create workout log';
      set({ error: message });
      throw new Error(message, { cause: err });
    }
  },

  // PATCH /api/v1/workout/logs/:id
  updateWorkoutLog: async (id, data) => {
    try {
      const res = await API.patch(`/workout/logs/${id}`, data);
      set({ selectedLog: res.data.data });
      return res.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update workout log';
      set({ error: message });
      throw new Error(message, { cause: err });
    }
  },

  // DELETE /api/v1/workout/logs/:id
  deleteWorkoutLog: async (id) => {
    try {
      await API.delete(`/workout/logs/${id}`);
      set((state) => ({ workoutLogs: state.workoutLogs.filter((log) => log._id !== id) }));
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to delete workout log';
      set({ error: message });
      throw new Error(message, { cause: err });
    }
  },

  // ── Plans ──

  // GET /api/v1/workout/plans
  fetchWorkoutPlans: async ({ userId = '', page = 1, limit = 10 } = {}) => {
    set({ isLoadingPlans: true, error: null });
    try {
      const res = await API.get('/workout/plans', { params: { userId, page, limit } });
      set({
        workoutPlans: res.data.data.docs || res.data.data,
        plansPagination: {
          totalDocs: res.data.data.totalDocs,
          totalPages: res.data.data.totalPages,
          page: res.data.data.page,
        },
        isLoadingPlans: false,
      });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch workout plans', isLoadingPlans: false });
    }
  },

  clearSelectedLog: () => set({ selectedLog: null }),
  clearError: () => set({ error: null }),
}));

export default useWorkoutsStore;
