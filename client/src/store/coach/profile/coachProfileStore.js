import { create } from 'zustand';
import { fetchCoachProfileService, updateCoachProfileService, uploadCoachAvatarService } from '../../../services/coachProfile.service';

const useCoachProfileStore = create((set) => ({
    profile:   null,
    isLoading: false,
    isSaving:  false,

    fetchProfile: async () => {
        set({ isLoading: true });
        try {
            const res = await fetchCoachProfileService();
            set({ profile: res.data?.data || null });
        } finally {
            set({ isLoading: false });
        }
    },

    updateProfile: async (data) => {
        set({ isSaving: true });
        try {
            const res = await updateCoachProfileService(data);
            set({ profile: res.data?.data || null, isSaving: false });
        } catch (err) {
            set({ isSaving: false });
            throw err;
        }
    },

    uploadAvatar: async (file) => {
        set({ isSaving: true });
        try {
            const res = await uploadCoachAvatarService(file);
            const avatar = res.data?.data?.profile?.avatar;
            if (avatar) set((s) => ({ profile: { ...s.profile, avatar } }));
        } finally {
            set({ isSaving: false });
        }
    },
}));

export default useCoachProfileStore;
