import { create } from 'zustand';
import { fetchCoachProfileService, updateCoachProfileService, uploadCoachAvatarService } from '../../../services/coachProfile.service';
import useAuthStore from '../../auth/authStore';

const useCoachProfileStore = create((set) => ({
    profile:   null,
    isLoading: false,
    isSaving:  false,

    fetchProfile: async () => {
        set({ isLoading: true });
        try {
            const res = await fetchCoachProfileService();
            const profile = res.data?.data || null;
            set({ profile });
            if (profile) {
                const currentAuthUser = useAuthStore.getState().user || {};
                useAuthStore.getState().updateUser({
                    ...currentAuthUser,
                    profile: {
                        ...(currentAuthUser.profile || {}),
                        ...profile,
                    },
                });
            }
        } finally {
            set({ isLoading: false });
        }
    },

    updateProfile: async (data) => {
        set({ isSaving: true });
        try {
            const res = await updateCoachProfileService(data);
            const profile = res.data?.data || null;
            set({ profile, isSaving: false });
            if (profile) {
                const currentAuthUser = useAuthStore.getState().user || {};
                useAuthStore.getState().updateUser({
                    ...currentAuthUser,
                    profile: {
                        ...(currentAuthUser.profile || {}),
                        ...profile,
                    },
                });
            }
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
            if (avatar) {
                set((s) => ({ profile: { ...s.profile, avatar } }));
                const currentAuthUser = useAuthStore.getState().user || {};
                useAuthStore.getState().updateUser({
                    ...currentAuthUser,
                    avatar,
                    profile: {
                        ...(currentAuthUser.profile || {}),
                        avatar,
                    },
                });
            }
        } finally {
            set({ isSaving: false });
        }
    },
}));

export default useCoachProfileStore;
