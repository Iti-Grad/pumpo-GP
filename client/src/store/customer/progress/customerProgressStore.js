import { create } from 'zustand';
import API from '../../../services/auth.service.js';
import { uploadProgressPhoto } from '../../../config/supabase.js';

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
      // 1. Upload all three photos to Supabase
      const [frontImage, sideImage, backImage] = await Promise.all([
        uploadProgressPhoto(frontFile, 'front'),
        uploadProgressPhoto(sideFile,  'side'),
        uploadProgressPhoto(backFile,  'back'),
      ]);

      // 2. Send URLs to backend
      const res = await API.post('/progress', { frontImage, sideImage, backImage });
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