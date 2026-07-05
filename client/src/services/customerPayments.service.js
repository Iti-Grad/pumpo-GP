import API from './api';

export const fetchCustomerPaymentsService = ({ page = 1, limit = 10, status } = {}) =>
  API.get('/payments/my-payments', {
    params: {
      page,
      limit,
      ...(status && status !== 'all' && { status }),
    },
  });
