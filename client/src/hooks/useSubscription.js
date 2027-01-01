import { useEffect } from 'react';
import API from '../services/api';
import useAuthStore from '../store/auth/authStore';

/**
 * The logged-in client's subscription. The server decides what is allowed; this only
 * keeps the screens from offering buttons that would be refused.
 */
const useSubscription = () => {
  const subscription = useAuthStore((s) => s.user?.subscription);
  return { ...subscription, canAdd: subscription?.state === 'active' };
};

/** Asks the server for the current state when the page opens and when the client comes back to it. */
export const useSubscriptionRefresh = () => {
  useEffect(() => {
    let lastCheck = 0;
    const refresh = async () => {
      if (document.visibilityState !== 'visible' || Date.now() - lastCheck < 30_000) return;
      lastCheck = Date.now();
      try {
        const res = await API.get('/users/profile');
        const { _id, subscription, coachId } = res.data.data;
        const { user, updateUser } = useAuthStore.getState();
        if (user?._id === _id) updateUser({ subscription, coachId });
      } catch {
        // Keep the last known state; the next visit tries again
      }
    };
    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
  }, []);
};

export default useSubscription;
