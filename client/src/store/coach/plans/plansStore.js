import { create } from 'zustand';
import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
  withCredentials: true,
});

const usePlansStore = create((set) => ({
  plans: [],
  selectedPlan: null,
  isLoadingPlans: false,
  error: null,

  fetchPlans: async (customerId) => {
    set({ isLoadingPlans: true, error: null });
    try {
      const res = await API.get('/plans', { params: { userId: customerId } });
      set({
        plans: res.data.data?.docs || res.data.data || [],
        isLoadingPlans: false,
      });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch macro plans', isLoadingPlans: false });
    }
  },

  createPlan: async (data) => {
    try {
      const res = await API.post('/plans', data);
      set((state) => ({ plans: [res.data.data, ...state.plans] }));
      return res.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to create macro plan';
      set({ error: message });
      throw new Error(message, { cause: err });
    }
  },

  updatePlan: async (id, data) => {
    try {
      const res = await API.put(`/plans/${id}`, data);
      set((state) => ({
        plans: state.plans.map((p) => (p._id === id ? res.data.data : p)),
        selectedPlan: res.data.data,
      }));
      return res.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update macro plan';
      set({ error: message });
      throw new Error(message, { cause: err });
    }
  },

  deletePlan: async (id) => {
    try {
      await API.delete(`/plans/${id}`);
      set((state) => ({ plans: state.plans.filter((p) => p._id !== id) }));
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to delete macro plan';
      set({ error: message });
      throw new Error(message, { cause: err });
    }
  },

  clearError: () => set({ error: null }),
}));

export default usePlansStore;
