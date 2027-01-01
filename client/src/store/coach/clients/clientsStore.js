import { create } from 'zustand';
import API from '../../../services/api';

let latestListRequest = 0;

const useClientsStore = create((set) => ({
  // state
  clients: [],
  clientCounts: null,
  pagination: null,
  selectedClient: null,
  clientProgress: null,
  isLoadingClients: false,
  isLoadingDetails: false,
  error: null,

  // GET /api/v1/coach/my-customers
  // status: '' (everyone), 'waiting', 'active', 'expired' or 'blocked'
  fetchClients: async ({ search = '', status = '', page = 1, limit = 5 } = {}) => {
    const request = ++latestListRequest;
    // Each page needs a different list, so never show the one another page loaded
    set({ isLoadingClients: true, error: null, clients: [] });
    try {
      const res = await API.get('/coach/my-customers', { params: { search, status, page, limit } });
      if (request !== latestListRequest) return; // a newer search or tab replaced this one
      const { docs, totalDocs, totalPages } = res.data.data;
      set({ clients: docs, pagination: { totalDocs, totalPages, page: res.data.data.page }, isLoadingClients: false });
    } catch (err) {
      if (request !== latestListRequest) return;
      set({ error: err.response?.data?.message || 'Failed to fetch clients', isLoadingClients: false });
    }
  },

  // GET /api/v1/coach/client-counts
  fetchClientCounts: async () => {
    try {
      const res = await API.get('/coach/client-counts');
      set({ clientCounts: res.data.data });
    } catch {
      set({ clientCounts: null }); // the tabs simply show no numbers
    }
  },

  // PATCH /api/v1/coach/clients/:id/block
  setClientBlocked: async (id, blocked) => {
    const res = await API.patch(`/coach/clients/${id}/block`, { blocked });
    set({ selectedClient: res.data.data });
  },

  // After an activation, a renewal or an early end
  setSubscription: (subscription) => set((s) => ({ selectedClient: { ...s.selectedClient, subscription } })),

  // GET /api/v1/coach/customer-details/:id
  fetchClientDetails: async (id) => {
    set({ isLoadingDetails: true, error: null });
    try {
      const res = await API.get(`/coach/customer-details/${id}`);
      set({ selectedClient: res.data.data, isLoadingDetails: false });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch client details', isLoadingDetails: false });
    }
  },

  // GET /api/v1/coach/customer-progress/:id
  fetchClientProgress: async (id, period) => {
    try {
      const res = await API.get(`/coach/customer-progress/${id}`, {
        params: { period },
      });
      set({ clientProgress: res.data.data });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch client progress' });
    }
  },

  // PATCH /api/v1/coach/customer-profile/:id
  updateClientProfile: async (id, data) => {
    try {
      const res = await API.patch(`/coach/customer-profile/${id}`, data);
      set({ selectedClient: res.data.data });
      return res.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update client profile';
        set({ error: message, isLoading: false });
        throw new Error(message, { cause: err });    }
  },

  clearSelectedClient: () => set({ selectedClient: null, clientProgress: null }),
  clearError: () => set({ error: null }),
}));

export default useClientsStore;