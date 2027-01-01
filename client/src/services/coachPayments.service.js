import API from './api';

export const fetchCoachPaymentsService = ({ page = 1, limit = 20, status, clientId } = {}) =>
    API.get('/coach/payments', { params: { page, limit, clientId, ...(status && status !== 'all' && { status }) } });

export const fetchCoachPaymentByIdService = (id) =>
    API.get(`/coach/payments/${id}`);

export const activateSubscriptionService = (clientId, data) =>
    API.post(`/coach/clients/${clientId}/activate`, data);

export const endSubscriptionService = (clientId) =>
    API.post(`/coach/clients/${clientId}/end-subscription`);

export const voidPaymentService = (id, reason) =>
    API.post(`/coach/payments/${id}/void`, { reason });
