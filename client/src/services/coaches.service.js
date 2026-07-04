import API from './api';

export const fetchCoachesService = ({ page = 1, limit = 12, search = '' } = {}) =>
    API.get('/users/coaches', { params: { page, limit, ...(search && { search }) } });

export const fetchCoachByIdService = (id) =>
    API.get(`/users/coaches/${id}`);

export const requestCoachService = (coachId) =>
    API.post('/users/request-coach', { coachId });

export const createCheckoutSessionService = (coachId, amount) =>
    API.post('/payments/create-checkout-session', { coachId, amount });
