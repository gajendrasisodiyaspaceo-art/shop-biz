import api from './api';

export const getDashboardApi = () => api.get('/admin/dashboard');
export const getVerificationsApi = (params) => api.get('/admin/verifications', { params });
export const updateVerificationApi = (id, data) => api.put(`/admin/verifications/${id}`, data);
export const getUsersApi = (params) => api.get('/admin/users', { params });
export const updateUserApi = (id, data) => api.put(`/admin/users/${id}`, data);
export const updateUserStatusApi = (id, data) => api.put(`/admin/users/${id}/status`, data);
export const getCategoriesApi = () => api.get('/admin/categories');
export const createCategoryApi = (data) => api.post('/admin/categories', data);
export const updateCategoryApi = (id, data) => api.put(`/admin/categories/${id}`, data);
export const deleteCategoryApi = (id) => api.delete(`/admin/categories/${id}`);
export const getNotificationsApi = () => api.get('/admin/notifications');
export const markNotificationReadApi = (id) => api.put(`/admin/notifications/${id}/read`);

// Orders & Transactions
export const getAdminOrdersApi = (params) => api.get('/admin/orders', { params });
export const getTransactionsApi = () => api.get('/admin/transactions');

// Commissions
export const getCommissionsApi = (params) => api.get('/admin/commissions', { params });
export const updateCommissionConfigApi = (data) => api.put('/admin/commissions/config', data);
export const collectCommissionApi = (id) => api.put(`/admin/commissions/${id}/collect`);

// Analytics
export const getAdvancedAnalyticsApi = () => api.get('/admin/analytics');

// Disputes
export const getDisputesApi = (params) => api.get('/admin/disputes', { params });
export const resolveDisputeApi = (id, data) => api.put(`/admin/disputes/${id}`, data);

// Content Management
export const getContentApi = (params) => api.get('/admin/content', { params });
export const createContentApi = (data) => api.post('/admin/content', data);
export const updateContentApi = (id, data) => api.put(`/admin/content/${id}`, data);
export const deleteContentApi = (id) => api.delete(`/admin/content/${id}`);

// Vendor Performance
export const getVendorPerformanceApi = () => api.get('/admin/vendors/performance');
export const getVendorPerformanceDetailApi = (id) => api.get(`/admin/vendors/${id}/performance`);

// Audit & Compliance
export const getAuditLogsApi = (params) => api.get('/admin/audit-logs', { params });
export const getComplianceDashboardApi = () => api.get('/admin/compliance');
