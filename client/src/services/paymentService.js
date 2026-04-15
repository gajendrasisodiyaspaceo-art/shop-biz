import api from './api';

export const initiatePaymentApi = (data) => api.post('/payments/initiate', data);
export const getPaymentStatusApi = (orderId) => api.get(`/payments/order/${orderId}`);
export const requestRefundApi = (data) => api.post('/payments/refund', data);
export const getPaymentHistoryApi = (params) => api.get('/payments/history', { params });
