import api from './api';

export const getDashboardApi = () => api.get('/admin/dashboard');
export const getVerificationsApi = (params) => api.get('/admin/verifications', { params });
export const updateVerificationApi = (id, data) => api.put(`/admin/verifications/${id}`, data);
export const getUsersApi = (params) => api.get('/admin/users', { params });
export const updateUserStatusApi = (id, data) => api.put(`/admin/users/${id}/status`, data);
export const getCategoriesApi = () => api.get('/admin/categories');
export const createCategoryApi = (data) => api.post('/admin/categories', data);
export const updateCategoryApi = (id, data) => api.put(`/admin/categories/${id}`, data);
export const deleteCategoryApi = (id) => api.delete(`/admin/categories/${id}`);
export const getNotificationsApi = () => api.get('/admin/notifications');
export const markNotificationReadApi = (id) => api.put(`/admin/notifications/${id}/read`);
