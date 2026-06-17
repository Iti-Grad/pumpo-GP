import { create } from 'zustand';
import {
    sendRequestService,
    acceptRequestService,
    rejectRequestService,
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

    // Load all three lists in parallel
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
        const res = await sendRequestService(userId);
        const newRequest = res.data.data;
        set((state) => ({ sent: [newRequest, ...state.sent] }));
    },

    acceptRequest: async (userId) => {
        await acceptRequestService(userId);
        const { pending, connections } = get();
        const request = pending.find((r) => r.requester?._id === userId);

        set({
            pending: pending.filter((r) => r.requester?._id !== userId),
            connections: request
                ? [
                      ...connections,
                      {
                          _id: request._id,
                          status: 'accepted',
                          user: request.requester,
                      },
                  ]
                : connections,
        });
    },

    rejectRequest: async (userId) => {
        await rejectRequestService(userId);
        set((state) => ({
            pending: state.pending.filter((r) => r.requester?._id !== userId),
        }));
    },

    cancelSentRequest: async (userId) => {
        await rejectRequestService(userId);
        set((state) => ({
            sent: state.sent.filter((r) => r.receiver?._id !== userId),
        }));
    },

    removeConnection: async (userId) => {
        await removeConnectionService(userId);
        set((state) => ({
            connections: state.connections.filter((c) => c.user?._id !== userId),
        }));
    },

    // Pure helper — returns connection status for a given userId
    getStatus: (userId) => {
        if (!userId) return 'none';
        const { connections, pending, sent } = get();
        if (connections.some((c) => c.user?._id === userId)) return 'connected';
        if (pending.some((r) => r.requester?._id === userId)) return 'pending_received';
        if (sent.some((r) => r.receiver?._id === userId)) return 'pending_sent';
        return 'none';
    },
}));

export default useConnectionStore;
