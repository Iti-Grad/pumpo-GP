import { create } from 'zustand';
import API from '../../../services/auth.service.js';

const rangeToDates = (range) => {
  const end = new Date();
  const start = new Date();
  if (range === '1W')      start.setDate(end.getDate() - 7);
  else if (range === '1M') start.setDate(end.getDate() - 30);
  else                     start.setDate(end.getDate() - 90); 
  return { startDate: start.toISOString(), endDate: end.toISOString() };
};

// ADJUST: this function tries to recognize the response format automatically from AnalyticsService.
const normalizeSeries = (raw) => {
  if (!raw) return [];
  const arr = Array.isArray(raw) ? raw
    : raw.series || raw.daily || raw.points || raw.data || [];
  if (!Array.isArray(arr)) return [];
  return arr.map((item) => ({
    label: item.day || item.date || item.label || item._id || '',
    value: item.volume ?? item.totalVolume ?? item.value ?? item.calories ?? item.totalCalories ?? 0,
  }));
};

const useCustomerAnalyticsStore = create((set) => ({
  workoutAnalytics: null,
  nutritionAnalytics: null,
  isLoadingWorkoutAnalytics: false,
  isLoadingNutritionAnalytics: false,
  error: null,

  fetchWorkoutAnalytics: async (range = '1W') => {
    set({ isLoadingWorkoutAnalytics: true, error: null });
    try {
      const { startDate, endDate } = rangeToDates(range);
      const res = await API.get('/analytics/workouts', { params: { startDate, endDate } });
      set({ workoutAnalytics: res.data.data, isLoadingWorkoutAnalytics: false });
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch workout analytics';
      set({ error: message, isLoadingWorkoutAnalytics: false });
    }
  },

  fetchNutritionAnalytics: async (range = '1W') => {
    set({ isLoadingNutritionAnalytics: true, error: null });
    try {
      const { startDate, endDate } = rangeToDates(range);
      const res = await API.get('/analytics/nutrition', { params: { startDate, endDate } });
      set({ nutritionAnalytics: res.data.data, isLoadingNutritionAnalytics: false });
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch nutrition analytics';
      set({ error: message, isLoadingNutritionAnalytics: false });
    }
  },
}));

export { normalizeSeries };
export default useCustomerAnalyticsStore;