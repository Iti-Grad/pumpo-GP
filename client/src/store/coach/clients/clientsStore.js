import { create } from 'zustand';
import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
  withCredentials: true,
});

const useClientsStore = create((set) => ({
  // state
  clients: [],
  pagination: null,
  selectedClient: null,
  clientProgress: null,
  isLoadingClients: false,
  isLoadingDetails: false,
  error: null,

  // GET /api/v1/coach/my-customers
  // Server expects status omitted (or 'active' | 'restricted') — never an empty string
  fetchClients: async ({ search = '', status = '', page = 1, limit = 5 } = {}) => {
    set({ isLoadingClients: true, error: null });
    const STATUS_SERVER = { ACTIVE: 'active', INACTIVE: 'restricted', active: 'active', restricted: 'restricted' };
    const serverStatus = STATUS_SERVER[status];
    try {
      const res = await API.get('/coach/my-customers', {
        params: { search, page, limit, ...(serverStatus && { status: serverStatus }) },
      });
      set({
        clients: res.data.data.docs || res.data.data,
        pagination: {
          totalDocs: res.data.data.totalDocs,
          totalPages: res.data.data.totalPages,
          page: res.data.data.page,
        },
        isLoadingClients: false,
      });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to fetch clients', isLoadingClients: false });
    }
  },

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

  // POST /api/v1/coach/link-customer
  linkClient: async (email) => {
    try {
      const res = await API.post('/coach/link-customer', { email });
      return res.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to link client';
        set({ error: message, isLoading: false });
        throw new Error(message, { cause: err });    }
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

  // DELETE /api/v1/coach/unlink-customer/:id
  unlinkClient: async (id) => {
    try {
      await API.delete(`/coach/unlink-customer/${id}`);
      set((state) => ({
        clients: state.clients.filter((c) => c._id !== id),
      }));
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to unlink client';
        set({ error: message, isLoading: false });
        throw new Error(message, { cause: err });
    }
  },

  clearSelectedClient: () => set({ selectedClient: null, clientProgress: null }),
  clearError: () => set({ error: null }),
}));

export default useClientsStore;