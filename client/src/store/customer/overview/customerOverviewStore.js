import { create } from 'zustand';
import API from '../../../services/auth.service.js';
import useAuthStore from '../../auth/authStore.js';

const useCustomerOverviewStore = create((set) => ({
  profile: null,
  workoutLogs: [],
  nutritionLogs: [],
  scores: [],
  isLoadingProfile: false,
  isLoadingWorkouts: false,
  isLoadingNutrition: false,
  isLoadingScores: false,
  isUploadingAvatar: false,
  error: null,

  fetchProfile: async () => {
    set({ isLoadingProfile: true, error: null });
    try {
      const res = await API.get('/users/profile');
      const userData = res.data.data;
      
      const serverPhone = userData?.phone || userData?.profile?.phone || userData?.phoneNumber || userData?.profile?.phoneNumber || '';
      
      const serverFitnessGoal = userData?.fitnessGoal || userData?.profile?.fitnessGoal || userData?.fitnessGoals || userData?.profile?.fitnessGoals || '';

      const mergedProfile = {
        ...userData,
        ...userData.profile,
        email: userData.email,
        role:  userData.role,
        phoneNumber: serverPhone,
        phone: serverPhone,
        fitnessGoal: serverFitnessGoal,  
        fitnessGoals: serverFitnessGoal, 
      };
      set({ profile: mergedProfile, isLoadingProfile: false });

      if (userData) {
        const currentAuthUser = useAuthStore.getState().user || {};
        const avatarUrl = userData?.profile?.avatar || userData?.avatar || currentAuthUser?.avatar || currentAuthUser?.profile?.avatar || '';
        useAuthStore.getState().updateUser({
          ...currentAuthUser,
          ...userData,
          avatar: avatarUrl,
          profile: {
            ...(currentAuthUser.profile || {}),
            ...(userData.profile || {}),
            avatar: avatarUrl,
            phoneNumber: serverPhone,
            phone: serverPhone,
            fitnessGoal: serverFitnessGoal,
            fitnessGoals: serverFitnessGoal
          }
        });
      }
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch profile';
      set({ error: message, isLoadingProfile: false });
    }
  },

  updateProfile: async (data) => {
    try {
      const payload = {};
      if (data.fullName !== undefined)    payload.fullName    = data.fullName;
      if (data.fitnessGoal !== undefined) payload.fitnessGoal = data.fitnessGoal;
      if (data.phoneNumber !== undefined) { payload.phoneNumber = data.phoneNumber; payload.phone = data.phoneNumber; }
      if (data.age         !== undefined) payload.age         = data.age !== '' && data.age != null ? Number(data.age) : null;
      if (data.weight      !== undefined) payload.weight      = data.weight !== '' && data.weight != null ? Number(data.weight) : null;
      if (data.height      !== undefined) payload.height      = data.height !== '' && data.height != null ? Number(data.height) : null;
      if (data.gender      !== undefined) payload.gender      = data.gender || null;
      if (data.medicalConditions !== undefined) payload.medicalConditions = data.medicalConditions;
      if (data.bio         !== undefined) payload.bio         = data.bio;

      const res = await API.patch('/users/update-profile', payload);
      const userData = res.data.data;
      
      const serverPhone = userData?.phone || userData?.profile?.phone || userData?.phoneNumber || userData?.profile?.phoneNumber || data.phoneNumber;
      
      const updatedFitnessGoal = userData?.fitnessGoal || userData?.profile?.fitnessGoal || userData?.fitnessGoals || userData?.profile?.fitnessGoals || data.fitnessGoal;

      set((state) => ({
        profile: { 
          ...state.profile, 
          ...userData, 
          ...(userData?.profile || {}),
          phoneNumber: serverPhone,
          phone: serverPhone,
          fitnessGoal: updatedFitnessGoal,
          fitnessGoals: updatedFitnessGoal
        },
      }));

      const currentAuthUser = useAuthStore.getState().user || {};
      const avatarUrl = userData?.profile?.avatar || userData?.avatar || currentAuthUser?.avatar || currentAuthUser?.profile?.avatar || '';
      useAuthStore.getState().updateUser({
        ...currentAuthUser,
        ...userData,
        avatar: avatarUrl,
        profile: {
          ...(currentAuthUser?.profile || {}),
          ...(userData?.profile || {}),
          avatar: avatarUrl,
          phoneNumber: serverPhone,
          phone: serverPhone,
          fitnessGoal: updatedFitnessGoal,
          fitnessGoals: updatedFitnessGoal
        }
      });
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to update profile';
      throw new Error(message, { cause: err });
    }
  },

  uploadAvatar: async (file) => {
    set({ isUploadingAvatar: true });
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      
      const res = await API.patch('/users/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      const userData = res.data.data;
      const avatarUrl = userData?.profile?.avatar || userData?.avatar;
      
      set((state) => ({
        profile: { ...state.profile, avatar: avatarUrl },
        isUploadingAvatar: false,
      }));

      const currentAuthUser = useAuthStore.getState().user || {};
      useAuthStore.getState().updateUser({
        ...currentAuthUser,
        ...userData,
        avatar: avatarUrl, 
        profile: {
          ...(currentAuthUser?.profile || {}),
          ...(userData?.profile || {}),
          avatar: avatarUrl 
        }
      });

      return avatarUrl;
    } catch (err) {
      set({ isUploadingAvatar: false });
      const message = err?.response?.data?.message || 'Failed to upload avatar';
      throw new Error(message, { cause: err });
    }
  },

  fetchTodayWorkout: async () => {
    set({ isLoadingWorkouts: true, error: null });
    try {
      const res = await API.get('/workout/logs');
      set({
        workoutLogs: res.data.data?.docs || res.data.data || [],
        isLoadingWorkouts: false,
      });
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch workouts';
      set({ error: message, isLoadingWorkouts: false });
    }
  },

  fetchTodayNutrition: async () => {
    set({ isLoadingNutrition: true, error: null });
    try {
      const res = await API.get('/nutrition/logs');
      set({
        nutritionLogs: res.data.data?.docs || res.data.data || [],
        isLoadingNutrition: false,
      });
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch nutrition';
      set({ error: message, isLoadingNutrition: false });
    }
  },

  fetchScores: async () => {
    set({ isLoadingScores: true, error: null });
    try {
      const res = await API.get('/scores');
      set({
        scores: res.data.data?.docs || res.data.data || [],
        isLoadingScores: false,
      });
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch scores';
      set({ error: message, isLoadingScores: false });
    }
  },
}));

export default useCustomerOverviewStore;