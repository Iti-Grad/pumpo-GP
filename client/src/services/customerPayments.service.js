import API from './api';

export const fetchMyPaymentsService = ({ page = 1, limit = 20, status } = {}) =>
    API.get('/payments/my-payments', { params: { page, limit, ...(status && status !== 'all' && { status }) } });

export const fetchMyPaymentByIdService = (id) =>
    API.get(`/payments/my-payments/${id}`);