import API from './api';

export const fetchMyPackagesService = () =>
    API.get('/coach/packages');

export const createPackageService = (data) =>
    API.post('/coach/packages', data);

export const updatePackageService = (id, data) =>
    API.patch(`/coach/packages/${id}`, data);
