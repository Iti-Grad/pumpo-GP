import API from './api';

export const fetchCoachProfileService = () =>
    API.get('/coach/profile');

export const updateCoachProfileService = (data) =>
    API.patch('/coach/profile', data);

export const uploadCoachAvatarService = (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    return API.patch('/users/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
};
