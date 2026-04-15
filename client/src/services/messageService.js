import api from './api';

export const getMessagesApi = () => api.get('/messages');
export const sendMessageApi = (data) => api.post('/messages', data);
export const getConversationApi = (userId) => api.get(`/messages/${userId}`);
export const markAsReadApi = (id) => api.put(`/messages/${id}/read`);
