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

export default useAuthStore;