import { create } from 'zustand';
import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
  withCredentials: true,
});

const useCheckinsStore = create((set) => ({
  // state
  clientLogs: [],           // flat array of workout/nutrition log docs
  nutritionLogsCheckin: [], // nutrition docs (when API returns nested shape)
  scores: [],
  checkIns: [],             // GET /checkin?userId=... (client submissions)
  progressPhotos: [],       // GET /progress?userId=...
  isLoadingLogs: false,
  isLoadingScores: false,
  isLoadingCheckIns: false,
  isLoadingPhotos: false,
  error: null,

  // GET /api/v1/coach/customer-logs/:id
  // API may return flat array [{_id, date, type, summary, status}]
  // or nested object { workouts: { docs }, nutrition: { docs } }
  fetchClientLogs: async (id, { type = '', page = 1, limit = 10 } = {}) => {
    set({ isLoadingLogs: true, error: null });
    try {
      const res = await API.get(`/coach/customer-logs/${id}`, {
        params: { type, page, limit },
      });
      const data = res.data.data;

      let workoutDocs, nutritionDocs;
      if (Array.isArray(data)) {
        // flat array with a `type` field on each item
        if (type === 'workout') {
          workoutDocs = data;
          nutritionDocs = [];
        } else if (type === 'nutrition') {
          workoutDocs = [];
          nutritionDocs = data;
        } else {
          workoutDocs = data.filter((l) => l.type === 'workout');
          nutritionDocs = data.filter((l) => l.type === 'nutrition');
        }
      } else {
        // nested paginated object
        workoutDocs = data?.workouts?.docs ?? (type === 'workout' ? (data?.docs ?? []) : []);
        nutritionDocs = data?.nutrition?.docs ?? (type === 'nutrition' ? (data?.docs ?? []) : []);
      }

      set({ clientLogs: workoutDocs, nutritionLogsCheckin: nutritionDocs, isLoadingLogs: false });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch logs', isLoadingLogs: false });
    }
  },

  // GET /api/v1/checkin?userId=...
  fetchCheckIns: async (userId, { page = 1, limit = 10 } = {}) => {
    set({ isLoadingCheckIns: true, error: null });
    try {
      const res = await API.get('/checkin', { params: { userId, page, limit } });
      const data = res.data.data;
      set({
        checkIns: data?.docs ?? (Array.isArray(data) ? data : []),
        isLoadingCheckIns: false,
      });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch check-ins', isLoadingCheckIns: false });
    }
  },

  // GET /api/v1/progress?userId=...
  fetchProgressPhotos: async (userId, { page = 1, limit = 10 } = {}) => {
    set({ isLoadingPhotos: true, error: null });
    try {
      const res = await API.get('/progress', { params: { userId, page, limit } });
      const data = res.data.data;
      set({
        progressPhotos: data?.docs ?? (Array.isArray(data) ? data : []),
        isLoadingPhotos: false,
      });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch progress photos', isLoadingPhotos: false });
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
      set({ error: message });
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
      set({ error: message });
      throw new Error(message, { cause: err });
    }
  },

  clearLogs: () => set({ clientLogs: [], nutritionLogsCheckin: [], scores: [], checkIns: [], progressPhotos: [] }),
  clearError: () => set({ error: null }),
}));

export default useCheckinsStore;
