import { create } from 'zustand';
import API from '../../../services/auth.service.js';

const useCustomerCheckinStore = create((set) => ({
  checkins: [],
  isLoadingCheckins: false,
  isSubmitting: false,
  error: null,

  analysisByCheckinId: {},
  loadingAnalysisIds: [],

  fetchCheckins: async () => {
    set({ isLoadingCheckins: true, error: null });
    try {
      const res = await API.get('/checkin');
      set({
        checkins: res.data.data?.docs || res.data.data || [],
        isLoadingCheckins: false,
      });
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch check-ins';
      set({ error: message, isLoadingCheckins: false });
    }
  },

  submitCheckin: async (payload) => {
    set({ isSubmitting: true, error: null });
    try {
      const body = {
        weight:      payload.weight,
        energyLevel: payload.energyLevel,
      };
      if (payload.mood)             body.mood             = payload.mood;
      if (payload.notes)            body.notes            = payload.notes;
      if (payload.progressPhotoId)  body.progressPhotoId  = payload.progressPhotoId;

      const res = await API.post('/checkin', body);
      set({ isSubmitting: false });
      return res.data.data;
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to submit check-in';
      set({ error: message, isSubmitting: false });
      throw new Error(message, { cause: err });
    }
  },

  deleteCheckin: async (id) => {
    try {
      await API.delete(`/checkin/${id}`);
      set((state) => ({
        checkins: state.checkins.filter((c) => c._id !== id),
      }));
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to delete check-in';
      throw new Error(message, { cause: err });
    }
  },

  // GET /checkin/:id/analysis
  fetchCheckinAnalysis: async (checkinId) => {
    set((state) => ({
      loadingAnalysisIds: [...state.loadingAnalysisIds, checkinId],
      error: null,
    }));
    try {
      const res = await API.get(`/checkin/${checkinId}/analysis`);
      const analysis = res.data.data;
      set((state) => ({
        analysisByCheckinId: { ...state.analysisByCheckinId, [checkinId]: analysis },
        loadingAnalysisIds: state.loadingAnalysisIds.filter((id) => id !== checkinId),
      }));
      return analysis;
    } catch (err) {
      set((state) => ({
        loadingAnalysisIds: state.loadingAnalysisIds.filter((id) => id !== checkinId),
      }));
      const message = err?.response?.data?.message || 'Failed to fetch AI analysis';
      throw new Error(message, { cause: err });
    }
  },
}));

export default useCustomerCheckinStore;