import { create } from 'zustand';
import API from '../../../services/auth.service.js';

// Mock notifications — replace with real API when backend adds GET /api/v1/notifications
const MOCK_NOTIFICATIONS = [
  {
    _id: 'notif-1',
    type: 'WORKOUT_PLAN_PUBLISHED',
    content: 'Your coach published a new workout plan for this week.',
    isRead: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 min ago
  },
  {
    _id: 'notif-2',
    type: 'NUTRITION_TARGETS_SET',
    content: 'Your coach updated your nutrition targets. Check your nutrition hub.',
    isRead: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
  },
  {
    _id: 'notif-3',
    type: 'CHECKIN_SUBMITTED',
    content: 'Your coach reviewed your last check-in and left feedback.',
    isRead: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
  },
];

const useCustomerNotificationsStore = create((set, get) => ({
  notifications: [],
  isLoading: false,
  error: null,

  fetchNotifications: async () => {
    set({ isLoading: true, error: null });
    try {
      // TODO: replace with real API when backend adds GET /api/v1/notifications
      // const res = await API.get('/notifications');
      // set({ notifications: res.data.data || [], isLoading: false });
      await new Promise((resolve) => setTimeout(resolve, 400)); // simulate network
      set({ notifications: MOCK_NOTIFICATIONS, isLoading: false });
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to fetch notifications';
      set({ error: message, isLoading: false });
    }
  },

  markAsRead: async (id) => {
    // Optimistic update
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n._id === id ? { ...n, isRead: true } : n
      ),
    }));
    try {
      // TODO: replace with real API when backend adds PATCH /api/v1/notifications/:id/read
      // await API.patch(`/notifications/${id}/read`);
    } catch (err) {
      // Revert on failure
      set((state) => ({
        notifications: state.notifications.map((n) =>
          n._id === id ? { ...n, isRead: false } : n
        ),
      }));
    }
  },

  markAllAsRead: async () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
    }));
    try {
      // TODO: replace with real API when backend adds PATCH /api/v1/notifications/read-all
      // await API.patch('/notifications/read-all');
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  },

  getUnreadCount: () => {
    return get().notifications.filter((n) => !n.isRead).length;
  },
}));

export default useCustomerNotificationsStore;