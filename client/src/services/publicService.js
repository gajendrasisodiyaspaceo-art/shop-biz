import api from './api';

export const getPublicProductsApi = (params) => api.get('/public/products', { params });
export const getPublicProductApi = (id) => api.get(`/public/products/${id}`);
export const getPublicCategoriesApi = () => api.get('/public/categories');
export const getVendorPublicProfileApi = (id) => api.get(`/public/vendors/${id}`);
export const getVendorReviewsApi = (id, params) => api.get(`/public/vendors/${id}/reviews`, { params });
export const getPublicContentApi = (key) => api.get(`/public/content/${key}`);
export const getPublicContentListApi = (params) => api.get('/public/content', { params });
