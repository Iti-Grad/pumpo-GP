import { create } from 'zustand';
import API from '../../../services/auth.service.js';

const useCustomerPlansStore = create((set) => ({
  plans: [],
  activePlan: null,
  isLoadingPlans: false,
  error: null,

  fetchPlans: async () => {
    set({ isLoadingPlans: true, error: null });
    try {
      const res = await API.get('/plans');
      const plansList = res.data.data?.docs || res.data.data || [];
      const active = plansList.find(p => p.isActive) || plansList[0] || null;
      if (active) {
        // Fetch fully populated macro plan by ID!
        const detailRes = await API.get(`/plans/${active._id}`);
        set({ activePlan: detailRes.data.data, plans: plansList, isLoadingPlans: false });
      } else {
        set({ activePlan: null, plans: plansList, isLoadingPlans: false });
      }
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch macro plans', isLoadingPlans: false });
    }
  }
}));

export default useCustomerPlansStore;
