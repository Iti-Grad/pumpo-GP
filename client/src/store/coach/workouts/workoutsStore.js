import { create } from 'zustand';
import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
  withCredentials: true,
});

const useWorkoutsStore = create((set) => ({
  // state
  workoutLogs: [],
  selectedLog: null,
  pagination: null,
  isLoadingLogs: false,
  error: null,

  // GET /api/v1/workout/logs
  fetchWorkoutLogs: async ({ userId = '', page = 1, limit = 10 } = {}) => {
    set({ isLoadingLogs: true, error: null });
    try {
      const res = await API.get('/workout/logs', {
        params: { userId, page, limit },
      });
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
      const message = err.response?.data?.message || 'Failed to fetch workout log';
      set({ error: message });
    }
  },

  // POST /api/v1/workout/logs
  createWorkoutLog: async (data) => {
    try {
      const res = await API.post('/workout/logs', data);
      return res.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to create workout log';
        set({ error: message, isLoading: false });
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
        set({ error: message, isLoading: false });
        throw new Error(message, { cause: err });    }
  },

  // DELETE /api/v1/workout/logs/:id
  deleteWorkoutLog: async (id) => {
    try {
      await API.delete(`/workout/logs/${id}`);
      set((state) => ({
        workoutLogs: state.workoutLogs.filter((log) => log._id !== id),
      }));
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to delete workout log';
        set({ error: message, isLoading: false });
        throw new Error(message, { cause: err });
    }
  },

  clearSelectedLog: () => set({ selectedLog: null }),
  clearError: () => set({ error: null }),
}));

export default useWorkoutsStore;