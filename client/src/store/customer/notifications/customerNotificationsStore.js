import { create } from 'zustand';
import API from '../../../services/auth.service';

const useCustomerNotificationsStore = create((set) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  error: null,

  fetchNotifications: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await API.get('/notifications');
      const docs = res.data.data?.docs || [];
      const unread = docs.filter((n) => !n.isRead).length;
      set({ notifications: docs, unreadCount: unread, isLoading: false });
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to load notifications';
      set({ error: message, isLoading: false });
    }
  },

  markAsRead: async (notificationId) => {
    try {
      await API.patch(`/notifications/${notificationId}/read`);
      set((state) => {
        const updated = state.notifications.map((n) =>
          n._id === notificationId ? { ...n, isRead: true } : n
        );
        return {
          notifications: updated,
          unreadCount: updated.filter((n) => !n.isRead).length,
        };
      });
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to mark as read';
      throw new Error(message, { cause: err });
    }
  },

  markAllAsRead: async () => {
    try {
      await API.patch('/notifications/read-all');
      set((state) => ({
        notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
        unreadCount: 0,
      }));
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to mark all as read';
      throw new Error(message, { cause: err });
    }
  },

  // Called by Socket.IO listener to prepend a real-time notification
  addNotification: (notification) => {
    set((state) => {
      const alreadyExists = state.notifications.some((n) => n._id === notification._id);
      if (alreadyExists) return state;
      const updated = [notification, ...state.notifications];
      return {
        notifications: updated,
        unreadCount: updated.filter((n) => !n.isRead).length,
      };
    });
  },

  // Called when a notification's type/content is updated in-place (e.g. after accepting a connection request)
  updateNotification: (updatedFields) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n._id === updatedFields._id ? { ...n, ...updatedFields } : n
      ),
    }));
  },

  // Called when a notification is deleted server-side (e.g. after rejecting a connection request)
  removeNotification: (id) => {
    const removedId = String(id);
    set((state) => {
      const updated = state.notifications.filter((n) => String(n._id) !== removedId);
      return {
        notifications: updated,
        unreadCount: updated.filter((n) => !n.isRead).length,
      };
    });
  },
}));

export default useCustomerNotificationsStore;