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

// The analytics endpoints return summary objects only (no time series);
// the one chartable signal is `sessionDates` — bucket it into a series.
// Daily buckets for 1W, weekly buckets for 1M/3M.
const buildSessionsSeries = (sessionDates, range = '1W') => {
  if (!Array.isArray(sessionDates) || sessionDates.length === 0) return [];
  const days = range === '1W' ? 7 : range === '1M' ? 30 : 90;
  const end = new Date();
  end.setHours(0, 0, 0, 0);
  const start = new Date(end);
  start.setDate(end.getDate() - (days - 1));

  const counts = new Map();
  sessionDates.forEach((d) => {
    const day = new Date(d);
    day.setHours(0, 0, 0, 0);
    if (day < start || day > end) return;
    counts.set(day.getTime(), (counts.get(day.getTime()) || 0) + 1);
  });

  const series = [];
  if (range === '1W') {
    for (let i = 0; i < days; i++) {
      const day = new Date(start);
      day.setDate(start.getDate() + i);
      series.push({
        label: day.toLocaleDateString('en-US', { weekday: 'short' }),
        value: counts.get(day.getTime()) || 0,
      });
    }
  } else {
    for (let w = 0; w < Math.ceil(days / 7); w++) {
      const weekStart = new Date(start);
      weekStart.setDate(start.getDate() + w * 7);
      let value = 0;
      for (let i = 0; i < 7; i++) {
        const day = new Date(weekStart);
        day.setDate(weekStart.getDate() + i);
        value += counts.get(day.getTime()) || 0;
      }
      series.push({
        label: weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        value,
      });
    }
  }
  return series;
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

export { buildSessionsSeries };
export default useCustomerAnalyticsStore;