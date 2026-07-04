import { create } from 'zustand';
import { fetchCoachLogsService, updateLogStatusService } from '../../../services/coachLogs.service';

const useLogsStore = create((set, get) => ({
  logs: [],
  total: 0,
  page: 1,
  pages: 1,
  isLoading: false,
  isUpdating: false,
  error: null,

  fetchLogs: async ({ type, clientId, page = 1, limit = 20, status } = {}) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetchCoachLogsService({ type, clientId, page, limit, status });
      const data = res.data?.data;
      set({
        logs:  data?.docs  || [],
        total: data?.total || 0,
        page:  data?.page  || 1,
        pages: data?.pages || 1,
        isLoading: false,
      });
    } catch (err) {
      set({ isLoading: false, error: err?.response?.data?.message || 'Failed to load logs' });
    }
  },

  updateLogStatus: async (type, id, status) => {
    set({ isUpdating: true });
    try {
      await updateLogStatusService(type, id, status);
      // optimistic UI — update the log in the local list
      set((state) => ({
        logs: state.logs.map((l) => l._id === id ? { ...l, status } : l),
        isUpdating: false,
      }));
    } catch (err) {
      set({ isUpdating: false });
      throw err;
    }
  },
}));

export default useLogsStore;
