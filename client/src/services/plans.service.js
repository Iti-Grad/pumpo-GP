import API from './api';

/** type: 'workout' or 'nutrition' */
const data = (promise) => promise.then((res) => res.data.data);

export const fetchPlansService = (type, params) => data(API.get(`/${type}/plans`, { params: { limit: 50, ...params } }));
export const saveDraftService = (type, plan) => data(API.put(`/${type}/plans/draft`, plan));
export const publishPlanService = (type, id, weeks) => data(API.post(`/${type}/plans/${id}/publish`, { weeks }));
export const withdrawPlanService = (type, id) => data(API.post(`/${type}/plans/${id}/withdraw`));
export const deleteDraftService = (type, id) => data(API.delete(`/${type}/plans/${id}`));
