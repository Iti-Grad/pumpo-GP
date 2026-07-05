import { create } from 'zustand';
import { fetchMyPaymentsService } from '../../../services/customerPayments.service';

const usePaymentsStore = create((set) => ({
  payments: [],
  total: 0,
  totalSpent: 0,
  page: 1,
  pages: 1,
  isLoading: false,
  error: null,

  fetchPayments: async ({ page = 1, limit = 20, status } = {}) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetchMyPaymentsService({ page, limit, status });
      const data = res.data?.data;
      set({
        payments: data?.docs || [],
        total: data?.total || 0,
        totalSpent: data?.totalSpent || 0,
        page: data?.page || 1,
        pages: data?.pages || 1,
        isLoading: false,
      });
    } catch (err) {
      set({ isLoading: false, error: err?.response?.data?.message || 'Failed to load payments' });
    }
  },
}));

export default usePaymentsStore;
