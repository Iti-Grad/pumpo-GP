import useAuthStore from './authStore';

// get the full user object
export const useUser = () => useAuthStore((state) => state.user);

// get the token
export const useToken = () => useAuthStore((state) => state.token);

// check if authenticated
export const useIsAuthenticated = () => useAuthStore((state) => state.isAuthenticated);

// get user role
export const useUserRole = () => useAuthStore((state) => state.user?.role);

// get auth actions
export const useAuthActions = () => useAuthStore((state) => ({
  setAuth: state.setAuth,
  clearAuth: state.clearAuth,
  updateUser: state.updateUser,
}));