import api from './api';

// Dashboard
export const getBuyerDashboardApi = () => api.get('/buyer/dashboard');

// Profile
export const getBuyerProfileApi = () => api.get('/buyer/profile');
export const updateBuyerProfileApi = (data) => api.put('/buyer/profile', data);

// Addresses
export const getAddressesApi = () => api.get('/buyer/addresses');
export const createAddressApi = (data) => api.post('/buyer/addresses', data);
export const updateAddressApi = (id, data) => api.put(`/buyer/addresses/${id}`, data);
export const deleteAddressApi = (id) => api.delete(`/buyer/addresses/${id}`);

// Quotes
export const requestQuoteApi = (data) => api.post('/buyer/quotes', data);
export const getQuotesApi = (params) => api.get('/buyer/quotes', { params });
export const compareQuotesApi = (params) => api.get('/buyer/quotes/compare', { params });

// Orders
export const createOrderApi = (data) => api.post('/buyer/orders', data);
export const getOrdersApi = (params) => api.get('/buyer/orders', { params });
export const getOrderApi = (id) => api.get(`/buyer/orders/${id}`);
export const getPurchaseHistoryApi = (params) => api.get('/buyer/purchase-history', { params });

// Invoices
export const getBuyerInvoicesApi = (params) => api.get('/buyer/invoices', { params });

// Disputes
export const createDisputeApi = (orderId, data) => api.post(`/buyer/orders/${orderId}/dispute`, data);

// Receipt Confirmation
export const confirmReceiptApi = (orderId, data) => api.post(`/buyer/orders/${orderId}/confirm-receipt`, data);

// Reorder
export const reorderApi = (orderId) => api.post(`/buyer/orders/${orderId}/reorder`);

// Reviews
export const createReviewApi = (orderId, data) => api.post(`/buyer/orders/${orderId}/review`, data);

// Analytics
export const getBuyerAnalyticsApi = () => api.get('/buyer/analytics');
