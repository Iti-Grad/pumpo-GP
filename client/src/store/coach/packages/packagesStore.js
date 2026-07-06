import { create } from 'zustand';
import {
  fetchMyPackagesService,
  createPackageService,
  updatePackageService,
} from '../../../services/coachPackages.service';

const usePackagesStore = create((set, get) => ({
  packages: [],
  isLoading: false,
  isSaving: false,
  error: null,

  fetchPackages: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetchMyPackagesService();
      set({ packages: res.data?.data || [], isLoading: false });
    } catch (err) {
      set({ isLoading: false, error: err?.response?.data?.message || 'Failed to load packages' });
    }
  },

  createPackage: async (data) => {
    set({ isSaving: true });
    try {
      const res = await createPackageService(data);
      const pkg = res.data?.data;
      set({ packages: [pkg, ...get().packages], isSaving: false });
      return pkg;
    } catch (err) {
      set({ isSaving: false });
      throw err;
    }
  },

  updatePackage: async (id, data) => {
    set({ isSaving: true });
    try {
      const res = await updatePackageService(id, data);
      const pkg = res.data?.data;
      set({
        packages: get().packages.map((p) => (p._id === id ? pkg : p)),
        isSaving: false,
      });
      return pkg;
    } catch (err) {
      set({ isSaving: false });
      throw err;
    }
  },
}));

export default usePackagesStore;
