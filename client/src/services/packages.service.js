import API from './api';

/** Active packages and the currency; the coach's WhatsApp number only when logged in */
export const fetchPackageOfferService = () => API.get('/packages').then((res) => res.data.data);
