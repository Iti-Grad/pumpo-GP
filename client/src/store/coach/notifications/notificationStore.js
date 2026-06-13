import { create } from 'zustand';
import API from '../../../services/api';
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
      const docs = res.data.data.docs || [];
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
    if (get().socket) return; // Already connected

    const socket = io('http://localhost:8000', {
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
      console.log('📡 Received real-time notification:', notification);
      
      // Update state
      set((state) => {
        // Prevent duplicates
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

    socket.on('connect_error', (err) => {
      console.error('❌ Socket connection error:', err.message);
    });

    socket.on('disconnect', () => {
      console.log('🔌 Disconnected from notifications websocket');
    });

    set({ socket });
  },

  disconnectSocket: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null });
    }
  }
}));

export default useNotificationStore;
