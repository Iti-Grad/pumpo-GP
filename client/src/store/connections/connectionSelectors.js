import useConnectionStore from './connectionStore';

export const useConnections = () => useConnectionStore((s) => s.connections);
export const usePendingRequests = () => useConnectionStore((s) => s.pending);
export const useSentRequests = () => useConnectionStore((s) => s.sent);
export const useConnectionsLoading = () => useConnectionStore((s) => s.loading);
export const useConnectionStatus = (userId) => useConnectionStore((s) => s.getStatus(userId));

export const useConnectionActions = () => {
    const fetchAll = useConnectionStore((s) => s.fetchAll);
    const sendRequest = useConnectionStore((s) => s.sendRequest);
    const acceptRequest = useConnectionStore((s) => s.acceptRequest);
    const rejectRequest = useConnectionStore((s) => s.rejectRequest);
    const cancelSentRequest = useConnectionStore((s) => s.cancelSentRequest);
    const removeConnection = useConnectionStore((s) => s.removeConnection);
    return { fetchAll, sendRequest, acceptRequest, rejectRequest, cancelSentRequest, removeConnection };
};
