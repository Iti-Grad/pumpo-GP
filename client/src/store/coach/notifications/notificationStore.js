import { create } from 'zustand';
import API, { SOCKET_URL } from '../../../services/api';
import useAuthStore from '../../auth/authStore';
import { refreshSubscription } from '../../../hooks/useSubscription';
import useConnectionStore from '../../connections/connectionStore';
import useCustomerNotificationsStore from '../../customer/notifications/customerNotificationsStore';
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

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket'],
    });

    socket.on('connect', () => {
      console.log('🔌 Connected to notifications websocket');
    });

    socket.on('room_joined', (data) => {
      console.log('👥 Joined room:', data.room);
    });

    // ── Notification events ────────────────────────────────────────────────────

    socket.on('notification_received', (notification) => {
      const currentUserId = useAuthStore.getState().user?._id?.toString();
      if (currentUserId && notification.recipientId && notification.recipientId.toString() !== currentUserId) return;

      // Keep connection store in sync when the other party acts on a request
      if (notification.type === 'CONNECTION_ACCEPTED' || notification.type === 'CONNECTION_REQUEST') {
        useConnectionStore.getState().fetchAll();
      }

      // The coach activated, renewed or ended this client's subscription: unlock or lock the screens now
      if (notification.type?.startsWith('SUBSCRIPTION_') && useAuthStore.getState().user?.role === 'Customer') {
        refreshSubscription();
      }

      // Update state
      set((state) => {
        if (state.notifications.some(n => n._id === notification._id)) return state;
        const updated = [notification, ...state.notifications];
        const unread = updated.filter(n => !n.isRead).length;
        return { notifications: updated, unreadCount: unread };
      });

      // Also update the customer notifications store (used by NotificationPanel)
      useCustomerNotificationsStore.getState().addNotification(notification);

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
          fontWeight: 600,
          textTransform: 'uppercase',
        }
      });
    });

    // Fired when a notification's type is updated in-place (e.g. CONNECTION_REQUEST → CONNECTION_ACCEPTED)
    socket.on('notification_updated', (updatedFields) => {
      set((state) => ({
        notifications: state.notifications.map(n =>
          n._id === updatedFields._id ? { ...n, ...updatedFields } : n
        ),
      }));
      useCustomerNotificationsStore.getState().updateNotification(updatedFields);
    });

    socket.on('notification_removed', ({ _id }) => {
      const removedId = String(_id);
      set((state) => {
        const updated = state.notifications.filter(n => String(n._id) !== removedId);
        return { notifications: updated, unreadCount: updated.filter(n => !n.isRead).length };
      });
      useCustomerNotificationsStore.getState().removeNotification(removedId);
    });

    // ── Community feed events ──────────────────────────────────────────────────

    socket.on('feed:post_created', ({ post, authorId }) => {
      const currentUserId = useAuthStore.getState().user?._id?.toString();
      // Skip own posts — the creator already prepended theirs via createPost()
      if (authorId === currentUserId) return;
      // Private posts are only visible to accepted connections
      if (post.visibility === 'private') {
        const status = useConnectionStore.getState().getStatus(authorId);
        if (status !== 'connected') return;
      }
      useCommunityStore.getState().handleFeedPostCreated(post);
    });

    socket.on('feed:post_deleted', ({ postId, deletedByUserId }) => {
      const currentUserId = useAuthStore.getState().user?._id?.toString();
      // Skip own deletions — already handled locally by deletePost()
      if (deletedByUserId === currentUserId) return;
      useCommunityStore.getState().handleFeedPostDeleted(postId);
    });

    socket.on('feed:like_updated', ({ postId, likesCount }) => {
      // Always apply the authoritative server count; the liker's isLiked is managed optimistically
      useCommunityStore.getState().handleFeedLikeUpdated({ postId, likesCount });
    });

    socket.on('feed:comment_added', ({ postId, comment, commenterId }) => {
      const currentUserId = useAuthStore.getState().user?._id?.toString();
      // Skip own comments — commenter already added theirs via addComment()
      if (commenterId === currentUserId) return;
      useCommunityStore.getState().handleFeedCommentAdded({ postId, comment });
    });

    socket.on('feed:comment_deleted', ({ postId, commentId, deletedByUserId }) => {
      const currentUserId = useAuthStore.getState().user?._id?.toString();
      // Skip own deletions — already handled locally by deleteComment()
      if (deletedByUserId === currentUserId) return;
      useCommunityStore.getState().handleFeedCommentDeleted({ postId, commentId });
    });

    // ── Infrastructure events ──────────────────────────────────────────────────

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
