import { API } from './auth.service';

// Posts
export const fetchPostsService = (page = 1, limit = 10) =>
    API.get('/community/posts', { params: { page, limit } });

export const createPostService = (body) => {
    // Let the browser set Content-Type (with multipart boundary) for FormData;
    // don't force application/json which would break the file upload.
    const config = body instanceof FormData
        ? { headers: { 'Content-Type': undefined } }
        : {};
    return API.post('/community/posts', body, config);
};

export const updatePostService = (id, data) =>
    API.patch(`/community/posts/${id}`, data);

export const deletePostService = (id) =>
    API.delete(`/community/posts/${id}`);

export const toggleLikeService = (id) =>
    API.post(`/community/posts/${id}/like`);

// Comments
export const fetchCommentsService = (postId, page = 1, limit = 10) =>
    API.get(`/community/posts/${postId}/comments`, { params: { page, limit } });

export const addCommentService = (postId, content) =>
    API.post(`/community/posts/${postId}/comments`, { content });

export const deleteCommentService = (id) =>
    API.delete(`/community/comments/${id}`);

// Connections
export const sendRequestService = (userId) =>
    API.post(`/connections/${userId}`);

export const acceptRequestService = (userId) =>
    API.patch(`/connections/${userId}/accept`);

export const rejectRequestService = (userId) =>
    API.delete(`/connections/${userId}/reject`);

export const cancelRequestService = (userId) =>
    API.delete(`/connections/${userId}/cancel`);

export const removeConnectionService = (userId) =>
    API.delete(`/connections/${userId}`);

export const fetchConnectionsService = (page = 1, limit = 20) =>
    API.get('/connections', { params: { page, limit } });

export const fetchPendingService = () =>
    API.get('/connections/pending');

export const fetchSentService = () =>
    API.get('/connections/sent');
