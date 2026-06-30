import API from './api';

export const fetchCoachLogsService = ({ type = 'workout', clientId, page = 1, limit = 20, status } = {}) =>
    API.get('/coach/logs', {
        params: {
            type,
            page,
            limit,
            ...(clientId && { clientId }),
            ...(status && status !== 'all' && { status }),
        },
    });

export const updateLogStatusService = (type, id, status) =>
    API.patch(`/coach/logs/${type}/${id}/status`, { status });
