import { create } from 'zustand';
import API from '../../../services/auth.service.js';

const useCustomerCheckinStore = create((set) => ({
  checkins: [],
  isLoadingCheckins: false,
  isSubmitting: false,
  error: null,

  fetchCheckins: async () => {
    // TODO: replace with GET /api/v1/checkin/history when backend adds it
    set({ checkins: [], isLoadingCheckins: false });
  },

  submitCheckin: async (payload) => {
    // TODO: replace with POST /api/v1/checkin/submit when backend adds it
    set({ isSubmitting: true, error: null });
    try {
      const res = await API.post('/workout/logs', {
        exercises: [{ exerciseName: 'Weekly Check-in' }],
        overallNotes: JSON.stringify({
          weight: payload.weight,
          energyLevel: payload.energyLevel,
          notes: payload.notes,
        }),
      });
      set({ isSubmitting: false });
      return res.data.data;
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to submit check-in';
      set({ error: message, isSubmitting: false });
      throw new Error(message, { cause: err });
    }
  },
}));

export default useCustomerCheckinStore;