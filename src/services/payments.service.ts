import api from '../helpers/api';
import type { Payment, ApiResponse } from '../types';

export const paymentsService = {
  getPaymentHistory: async (params?: { limit?: number; page?: number }) => {
    const response = await api.get<ApiResponse<Payment[]>>('/payments', { params });
    return response.data.data;
  },

  getPaymentByOrderId: async (orderId: string) => {
    const response = await api.get<ApiResponse<Payment>>(`/payments/order/${orderId}`);
    return response.data.data;
  },

  getPaymentById: async (paymentId: string) => {
    const response = await api.get<ApiResponse<Payment>>(`/payments/${paymentId}`);
    return response.data.data;
  },

  createPaymentSession: async (orderId: string) => {
    const response = await api.post<ApiResponse<{ paymentSessionId: string; cfOrderId: string; payment_session_id?: string }>>('/payments/create', { orderId });
    return response.data.data;
  },
};
