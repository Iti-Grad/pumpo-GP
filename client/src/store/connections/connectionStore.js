import { create } from 'zustand';
import {
    sendRequestService,
    acceptRequestService,
    rejectRequestService,
    cancelRequestService,
    removeConnectionService,
    fetchConnectionsService,
    fetchPendingService,
    fetchSentService,
} from '../../services/community.service';

const useConnectionStore = create((set, get) => ({
    connections: [],  // accepted
    pending: [],      // incoming requests
    sent: [],         // outgoing requests
    loading: false,

    // Online presence — set of userId strings currently connected via socket
    onlineUserIds: new Set(),

    fetchAll: async () => {
        set({ loading: true });
        try {
            const [connRes, pendingRes, sentRes] = await Promise.all([
                fetchConnectionsService(),
                fetchPendingService(),
                fetchSentService(),
            ]);
            set({
                connections: connRes.data.data.docs || connRes.data.data,
                pending: pendingRes.data.data,
                sent: sentRes.data.data,
                loading: false,
            });
        } catch {
            set({ loading: false });
        }
    },

    sendRequest: async (userId) => {
        await sendRequestService(userId);
        // Optimistically mark this as a sent request so ConnectionButton
        // immediately switches to "Request Sent" without waiting for fetchAll.
        set((state) => ({
            sent: [{ _id: `temp_${userId}`, receiver: { _id: String(userId) } }, ...state.sent],
        }));
    },

    acceptRequest: async (userId) => {
        await acceptRequestService(userId);
        // Re-fetch everything so both pending and connections are accurate.
        await get().fetchAll();
    },

    rejectRequest: async (userId) => {
        await rejectRequestService(userId);
        await get().fetchAll();
    },

    cancelSentRequest: async (userId) => {
        await cancelRequestService(userId);
        set((state) => ({
            sent: state.sent.filter((r) => String(r.receiver?._id) !== String(userId)),
        }));
        await get().fetchAll();
    },

    removeConnection: async (userId) => {
        await removeConnectionService(userId);
        set((state) => ({
            connections: state.connections.filter((c) => String(c.user?._id) !== String(userId)),
        }));
    },

    // Pure helper — returns connection status for a given userId
    getStatus: (userId) => {
        if (!userId) return 'none';
        const id = String(userId);
        const { connections, pending, sent } = get();
        if (connections.some((c) => String(c.user?._id) === id)) return 'connected';
        if (pending.some((r) => String(r.requester?._id) === id)) return 'pending_received';
        if (sent.some((r) => String(r.receiver?._id) === id)) return 'pending_sent';
        return 'none';
    },

    // ── Presence helpers (called by notificationStore socket listeners) ────────

    setOnlineUsers: (userIds) => {
        set({ onlineUserIds: new Set(userIds.map(String)) });
    },

    addOnlineUser: (userId) => {
        set((state) => ({
            onlineUserIds: new Set([...state.onlineUserIds, String(userId)]),
        }));
    },

    removeOnlineUser: (userId) => {
        set((state) => {
            const next = new Set(state.onlineUserIds);
            next.delete(String(userId));
            return { onlineUserIds: next };
        });
    },

    isOnline: (userId) => get().onlineUserIds.has(String(userId)),
}));

export default useConnectionStore;
