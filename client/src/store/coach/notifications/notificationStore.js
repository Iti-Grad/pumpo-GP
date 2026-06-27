import { create } from 'zustand';
import API from '../../../services/api';
import useAuthStore from '../../auth/authStore';
import useConnectionStore from '../../connections/connectionStore';
import useCommunityStore from '../../community/communityStore';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,
  socket: null,
  isLoading: false,
  error: null,

  fetchNotifications: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await API.get('/notifications');
      const currentUserId = useAuthStore.getState().user?._id?.toString();
      const allDocs = res.data.data.docs || [];
      const docs = currentUserId
        ? allDocs.filter(n => n.recipientId?.toString() === currentUserId)
        : [];
      const unread = docs.filter(n => !n.isRead).length;
      set({
        notifications: docs,
        unreadCount: unread,
        isLoading: false
      });
    } catch (err) {
      set({
        error: err.response?.data?.message || 'Failed to fetch notifications',
        isLoading: false
      });
    }
  },

  markAsRead: async (id) => {
    try {
      await API.patch(`/notifications/${id}/read`);
      set((state) => {
        const updated = state.notifications.map(n =>
          n._id === id ? { ...n, isRead: true } : n
        );
        const unread = updated.filter(n => !n.isRead).length;
        return { notifications: updated, unreadCount: unread };
      });
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
  },

  markAllAsRead: async () => {
    try {
      await API.patch('/notifications/read-all');
      set((state) => {
        const updated = state.notifications.map(n => ({ ...n, isRead: true }));
        return { notifications: updated, unreadCount: 0 };
      });
      toast.success('All notifications marked as read');
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  },

  connectSocket: (token) => {
    // Skip if already connected — but allow reconnection if socket exists but is disconnected
    if (get().socket?.connected) return;

    // Clean up any stale disconnected socket before creating a new one
    const existing = get().socket;
    if (existing) {
      existing.removeAllListeners();
      existing.disconnect();
    }

    const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:8000', {
      auth: { token },
      transports: ['websocket'],
    });

    socket.on('connect', () => {
      console.log('🔌 Connected to notifications websocket');
    });

    socket.on('room_joined', (data) => {
      console.log('👥 Joined room:', data.room);
    });

    socket.on('notification_received', (notification) => {
      const currentUserId = useAuthStore.getState().user?._id?.toString();
      if (currentUserId && notification.recipientId && notification.recipientId.toString() !== currentUserId) return;

      // Keep connection store in sync when the other party acts on a request
      if (notification.type === 'CONNECTION_ACCEPTED' || notification.type === 'CONNECTION_REQUEST') {
        useConnectionStore.getState().fetchAll();
      }

      // Update state
      set((state) => {
        if (state.notifications.some(n => n._id === notification._id)) return state;
        const updated = [notification, ...state.notifications];
        const unread = updated.filter(n => !n.isRead).length;
        return { notifications: updated, unreadCount: unread };
      });

      // Display real-time toast alert using title and message
      const toastText = notification.title
        ? `${notification.title}: ${notification.message}`
        : notification.message;

      toast(toastText, {
        icon: '🔔',
        duration: 4000,
        position: 'top-right',
        style: {
          background: '#141414',
          color: '#C6F135',
          border: '1px solid rgba(198, 241, 53, 0.2)',
          fontFamily: '"Barlow Condensed", sans-serif',
          fontWeight: 600,
          textTransform: 'uppercase',
        }
      });
    });

    socket.on('notification_removed', ({ _id }) => {
      const removedId = String(_id);
      set((state) => {
        const updated = state.notifications.filter(n => String(n._id) !== removedId);
        return { notifications: updated, unreadCount: updated.filter(n => !n.isRead).length };
      });
    });

    // ── Community real-time events ────────────────────────────────────────────

    socket.on('post_new', (post) => {
      useCommunityStore.getState().handleNewPost(post);
    });

    socket.on('post_liked', (data) => {
      useCommunityStore.getState().handlePostLiked(data);
    });

    socket.on('post_comment_added', (data) => {
      useCommunityStore.getState().handleCommentAdded(data);
    });

    socket.on('post_comment_deleted', (data) => {
      useCommunityStore.getState().handleCommentDeleted(data);
    });

    socket.on('post_deleted', (data) => {
      useCommunityStore.getState().handlePostDeleted(data);
    });

    // ── Presence events ───────────────────────────────────────────────────────

    // Full snapshot on connect
    socket.on('online_users', ({ userIds }) => {
      useConnectionStore.getState().setOnlineUsers(userIds);
    });

    socket.on('user_online', ({ userId }) => {
      useConnectionStore.getState().addOnlineUser(userId);
    });

    socket.on('user_offline', ({ userId }) => {
      useConnectionStore.getState().removeOnlineUser(userId);
    });

    // ─────────────────────────────────────────────────────────────────────────

    socket.on('connect_error', (err) => {
      console.error('❌ Socket connection error:', err.message);
    });

    socket.on('disconnect', () => {
      console.log('🔌 Disconnected from notifications websocket');
      // Clear socket from store so connectSocket can create a fresh one next call
      set({ socket: null });
    });

    set({ socket });
  },

  clearNotifications: () => set({ notifications: [], unreadCount: 0, error: null }),

  disconnectSocket: () => {
    const { socket } = get();
    if (socket) {
      socket.removeAllListeners();
      socket.disconnect();
      set({ socket: null });
    }
  }
}));

export default useNotificationStore;
