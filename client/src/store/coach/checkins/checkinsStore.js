import { create } from 'zustand';
import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
  withCredentials: true,
});

const useCheckinsStore = create((set) => ({
  // state
  clientLogs: null,
  scores: [],
  isLoadingLogs: false,
  isLoadingScores: false,
  error: null,

  // GET /api/v1/coach/customer-logs/:id
  fetchClientLogs: async (id, { type = '', page = 1, limit = 10 } = {}) => {
    set({ isLoadingLogs: true, error: null });
    try {
      const res = await API.get(`/coach/customer-logs/${id}`, {
        params: { type, page, limit },
      });
      set({ clientLogs: res.data.data, isLoadingLogs: false });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch logs', isLoadingLogs: false });
    }
  },

  // GET /api/v1/scores
  fetchScores: async (userId) => {
    set({ isLoadingScores: true, error: null });
    try {
      const res = await API.get('/scores', { params: { userId } });
      set({ scores: res.data.data, isLoadingScores: false });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch scores', isLoadingScores: false });
    }
  },

  // POST /api/v1/coach/adherence-score
  submitAdherenceScore: async (data) => {
    try {
      const res = await API.post('/coach/adherence-score', data);
      return res.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to submit score';
      set({ error: message, isLoading: false });
        throw new Error(message, { cause: err });
    }
  },

  // PATCH /api/v1/scores/:id
  updateScore: async (id, data) => {
    try {
      const res = await API.patch(`/scores/${id}`, data);
      return res.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update score';
        set({ error: message, isLoading: false });
        throw new Error(message, { cause: err });
    }
  },

  clearLogs: () => set({ clientLogs: null, scores: [] }),
  clearError: () => set({ error: null }),
}));

export default useCheckinsStore;