import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAuthStore = create(
  persist(
    (set) => ({
      // state
      token: null,
      user: null,
      isAuthenticated: false,

      // actions
      setAuth: (token, user) => set({
        token,
        user,
        isAuthenticated: true,
      }),

      setToken: (token) => set({ token }),

      clearAuth: () => set({
        token: null,
        user: null,
        isAuthenticated: false,
      }),

      updateUser: (userData) => set((state) => ({
        user: { ...state.user, ...userData },
      })),
    }),
    {
      name: 'pumpo-auth',
      partialize: (state) => ({
        // only persist token and user, not actions
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// Every tab keeps its own copy of the login. When another tab renews, switches or ends
// it, follow along; reload if the user changed, so no data of the previous one stays visible.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', async (event) => {
    if (event.key !== 'pumpo-auth') return;
    const before = useAuthStore.getState().user?._id;
    await useAuthStore.persist.rehydrate();
    if (before && before !== useAuthStore.getState().user?._id) window.location.reload();
  });
}

export default useAuthStore;
