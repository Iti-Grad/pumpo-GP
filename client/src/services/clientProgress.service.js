import API from './api';

const data = (promise) => promise.then((res) => res.data.data);

export const fetchProgressService = (clientId, { from, to }) => data(API.get(`/coach/customer-progress/${clientId}`, { params: { from, to } }));

/** path: /workout/logs, /nutrition/logs, /progress (photos) or /checkin */
export const fetchRecordsService = (path, clientId, { from, to }, page = 1, limit = 10) =>
  data(API.get(path, { params: { userId: clientId, from, to, page, limit } }));

export const sendFeedbackService = (clientId, feedback) => data(API.post('/coach/adherence-score', { userId: clientId, feedback }));
