import { create } from 'zustand';
import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
  withCredentials: true,
});

const useOverviewStore = create((set) => ({
  // state
  dashboardSummary: null,
  recentActivity: [],
  isLoadingSummary: false,
  isLoadingActivity: false,
  error: null,

  // GET /api/v1/coach/dashboard-summary
  fetchDashboardSummary: async () => {
    set({ isLoadingSummary: true, error: null });
    try {
      const res = await API.get('/coach/dashboard-summary');
      set({ dashboardSummary: res.data.data, isLoadingSummary: false });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch summary', isLoadingSummary: false });
    }
  },

  // GET /api/v1/coach/recent-activity
  fetchRecentActivity: async () => {
    set({ isLoadingActivity: true, error: null });
    try {
      const res = await API.get('/coach/recent-activity');
      set({ recentActivity: res.data.data, isLoadingActivity: false });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch activity', isLoadingActivity: false });
    }
  },

  clearError: () => set({ error: null }),
}));

export default useOverviewStore;