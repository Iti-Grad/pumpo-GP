import { create } from 'zustand';
import API from '../../../services/auth.service.js';

const useCustomerProgressStore = create((set) => ({
  scores: [],
  isLoadingScores: false,
  error: null,

  fetchScores: async () => {
    set({ isLoadingScores: true, error: null });
    try {
      const res = await API.get('/scores');
      set({ scores: res.data.data?.docs || res.data.data || [], isLoadingScores: false });
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch scores';
      set({ error: message, isLoadingScores: false });
    }
  },
}));

export default useCustomerProgressStore;