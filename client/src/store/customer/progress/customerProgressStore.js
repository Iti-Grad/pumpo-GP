import { create } from 'zustand';
import API from '../../../services/auth.service.js';
import { shrinkPhoto } from '../../../utils/shrinkPhoto.js';

const useCustomerProgressStore = create((set) => ({
  scores:        [],
  progressPhotos: [],
  isLoadingScores:  false,
  isLoadingPhotos:  false,
  isUploadingPhotos: false,
  error: null,

  fetchScores: async () => {
    set({ isLoadingScores: true, error: null });
    try {
      const res = await API.get('/scores');
      set({ scores: res.data.data?.docs || res.data.data || [], isLoadingScores: false });
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch scores';
      set({ error: message, isLoadingScores: false });
    }
  },

  fetchProgressPhotos: async () => {
    set({ isLoadingPhotos: true, error: null });
    try {
      const res = await API.get('/progress');
      set({ progressPhotos: res.data.data?.docs || res.data.data || [], isLoadingPhotos: false });
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch progress photos';
      set({ error: message, isLoadingPhotos: false });
    }
  },

  submitProgressPhotos: async ({ frontFile, sideFile, backFile }) => {
    set({ isUploadingPhotos: true, error: null });
    try {
      const [front, side, back] = await Promise.all([frontFile, sideFile, backFile].map(shrinkPhoto))
        .catch((err) => { throw new Error('Please choose JPG or PNG photos', { cause: err }); });
      const form = new FormData();
      Object.entries({ front, side, back }).forEach(([name, photo]) => form.append(name, photo, `${name}.jpg`));
      const res = await API.post('/progress', form);
      const newPhoto = res.data.data;

      set((state) => ({
        progressPhotos: [newPhoto, ...state.progressPhotos],
        isUploadingPhotos: false,
      }));

      return newPhoto;
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || 'Failed to submit progress photos';
      set({ error: message, isUploadingPhotos: false });
      throw new Error(message, { cause: err });
    }
  },

  deleteProgressPhoto: async (id) => {
    try {
      await API.delete(`/progress/${id}`);
      set((state) => ({
        progressPhotos: state.progressPhotos.filter((p) => p._id !== id),
      }));
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to delete progress photo';
      throw new Error(message, { cause: err });
    }
  },
}));

export default useCustomerProgressStore;