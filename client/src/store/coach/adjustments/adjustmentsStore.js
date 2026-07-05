import { create } from 'zustand';
import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
  withCredentials: true,
});

const useAdjustmentsStore = create((set) => ({
  proposals: [],
  isLoadingProposals: false,
  isOperating: false,
  error: null,

  fetchProposals: async (customerId) => {
    set({ isLoadingProposals: true, error: null });
    try {
      const res = await API.get('/plan-adjustments', { params: { userId: customerId } });
      set({ proposals: res.data.data, isLoadingProposals: false });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch adjustments', isLoadingProposals: false });
    }
  },

  generateProposal: async (customerId) => {
    set({ isOperating: true, error: null });
    try {
      const res = await API.post(`/analysis/${customerId}/plan-adjustment`);
      set((state) => ({ proposals: [res.data.data, ...state.proposals], isOperating: false }));
      return res.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to generate proposal';
      set({ error: message, isOperating: false });
      throw new Error(message, { cause: err });
    }
  },

  approveProposal: async (id, coachNotes) => {
    set({ isOperating: true, error: null });
    try {
      const res = await API.post(`/plan-adjustments/${id}/approve`, { coachNotes });
      set((state) => ({
        proposals: state.proposals.map((p) => p._id === id ? { ...p, status: 'approved' } : p),
        isOperating: false
      }));
      return res.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to approve proposal';
      set({ error: message, isOperating: false });
      throw new Error(message, { cause: err });
    }
  },

  rejectProposal: async (id, coachNotes) => {
    set({ isOperating: true, error: null });
    try {
      const res = await API.post(`/plan-adjustments/${id}/reject`, { coachNotes });
      set((state) => ({
        proposals: state.proposals.map((p) => p._id === id ? { ...p, status: 'rejected' } : p),
        isOperating: false
      }));
      return res.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to reject proposal';
      set({ error: message, isOperating: false });
      throw new Error(message, { cause: err });
    }
  },

  clearError: () => set({ error: null }),
}));

export default useAdjustmentsStore;
