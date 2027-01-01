import API from './api';

/** The coach's public page, or null before the account is created */
export const fetchCoachService = () => API.get('/users/coach').then((res) => res.data.data);
