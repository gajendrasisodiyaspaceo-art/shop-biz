import api from './api';

// Dashboard
export const getVendorDashboardApi = () => api.get('/vendor/dashboard');

// Profile
export const getVendorProfileApi = () => api.get('/vendor/profile');
export const updateVendorProfileApi = (data) => api.put('/vendor/profile', data);

// Products
export const getProductsApi = (params) => api.get('/vendor/products', { params });
export const getProductApi = (id) => api.get(`/vendor/products/${id}`);
export const createProductApi = (data) => api.post('/vendor/products', data, {
  headers: { 'Content-Type': 'multipart/form-data' },
});
export const updateProductApi = (id, data) => api.put(`/vendor/products/${id}`, data, {
  headers: { 'Content-Type': 'multipart/form-data' },
});
export const deleteProductApi = (id) => api.delete(`/vendor/products/${id}`);

// Variants
export const createVariantApi = (productId, data) => api.post(`/vendor/products/${productId}/variants`, data, {
  headers: { 'Content-Type': 'multipart/form-data' },
});
export const updateVariantApi = (id, data) => api.put(`/vendor/variants/${id}`, data, {
  headers: { 'Content-Type': 'multipart/form-data' },
});
export const deleteVariantApi = (id) => api.delete(`/vendor/variants/${id}`);

// Bulk pricing
export const setBulkPricingApi = (productId, data) => api.post(`/vendor/products/${productId}/bulk-pricing`, data);

// Analytics
export const getVendorAnalyticsApi = () => api.get('/vendor/analytics');

// Inventory
export const getInventoryApi = (params) => api.get('/vendor/inventory', { params });

// Categories
export const getVendorCategoriesApi = () => api.get('/vendor/categories');
