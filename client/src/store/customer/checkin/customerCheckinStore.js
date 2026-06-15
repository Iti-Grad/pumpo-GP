import { create } from 'zustand';
import API from '../../../services/auth.service.js';

const useCustomerCheckinStore = create((set) => ({
  checkins: [],
  isLoadingCheckins: false,
  isSubmitting: false,
  error: null,

  fetchCheckins: async () => {
    set({ isLoadingCheckins: true, error: null });
    try {
      // GET /api/v1/scores — returns customer's own scores
      const res = await API.get('/scores');
      set({ checkins: res.data.data?.docs || res.data.data || [], isLoadingCheckins: false });
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch check-ins';
      set({ error: message, isLoadingCheckins: false });
    }
  },

  submitCheckin: async (payload) => {
    // TODO: replace with POST /api/v1/checkin/submit when backend adds it
    // For now: log workout with notes to represent the check-in
    set({ isSubmitting: true, error: null });
    try {
      const res = await API.post('/workout/logs', {
        exercises: [{ exerciseName: 'Weekly Check-in' }],
        overallNotes: JSON.stringify({
          weight: payload.weight,
          energyLevel: payload.energyLevel,
          workoutAdherence: payload.workoutAdherence,
          nutritionAdherence: payload.nutritionAdherence,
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