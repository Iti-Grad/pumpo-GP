import API from './api';

export const fetchCoachPaymentsService = ({ page = 1, limit = 20, status } = {}) =>
    API.get('/coach/payments', { params: { page, limit, ...(status && status !== 'all' && { status }) } });

export const fetchCoachPaymentByIdService = (id) =>
    API.get(`/coach/payments/${id}`);
