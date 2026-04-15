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

// Orders
export const getVendorOrdersApi = (params) => api.get('/vendor/orders', { params });
export const getVendorOrderApi = (id) => api.get(`/vendor/orders/${id}`);
export const updateOrderStatusApi = (id, data) => api.put(`/vendor/orders/${id}/status`, data);

// Invoices
export const createInvoiceApi = (orderId, data) => api.post(`/vendor/orders/${orderId}/invoice`, data);
export const getVendorInvoicesApi = (params) => api.get('/vendor/invoices', { params });

// Sales Analytics
export const getVendorSalesAnalyticsApi = () => api.get('/vendor/analytics/sales');
export const updateInvoiceStatusApi = (id, data) => api.put(`/vendor/invoices/${id}/status`, data);

// Commissions
export const getVendorCommissionsApi = (params) => api.get('/vendor/commissions', { params });

// Quotes
export const getVendorQuotesApi = (params) => api.get('/vendor/quotes', { params });
export const respondToQuoteApi = (id, data) => api.put(`/vendor/quotes/${id}`, data);

// Business Terms
export const getVendorTermsApi = () => api.get('/vendor/terms');
export const updateVendorTermsApi = (data) => api.put('/vendor/terms', data);
