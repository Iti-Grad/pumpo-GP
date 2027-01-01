import { create } from 'zustand';
import { fetchCoachPaymentsService, fetchCoachPaymentByIdService } from '../../../services/coachPayments.service';

const NO_TOTALS = { received: 0, receivedThisMonth: 0, payments: 0 };

const usePaymentsStore = create((set) => ({
  payments: [],
  total: 0,
  totals: NO_TOTALS,
  page: 1,
  pages: 1,
  isLoading: false,
  error: null,

  payment: null,
  isLoadingPayment: false,

  fetchPayments: async ({ page = 1, limit = 20, status } = {}) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetchCoachPaymentsService({ page, limit, status });
      const data = res.data?.data;
      set({
        payments: data?.docs || [],
        total: data?.total || 0,
        totals: data?.totals || NO_TOTALS,
        page: data?.page || 1,
        pages: data?.pages || 1,
        isLoading: false,
      });
    } catch (err) {
      set({ isLoading: false, error: err?.response?.data?.message || 'Failed to load payments' });
    }
  },

  fetchPaymentById: async (id) => {
    set({ isLoadingPayment: true, error: null, payment: null });
    try {
      const res = await fetchCoachPaymentByIdService(id);
      set({ payment: res.data?.data, isLoadingPayment: false });
    } catch (err) {
      set({
        isLoadingPayment: false,
        error: err?.response?.data?.message || 'Failed to load payment details',
      });
    }
  },

  clearPayment: () => set({ payment: null, error: null }),
}));

export default usePaymentsStore;
