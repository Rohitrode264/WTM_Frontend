import api from '../helpers/api';
import type { Order, OrderStats, PaginatedResponse, ApiResponse } from '../types';

export interface CreateOrderPayload {
  truckId: string;
  requiredLiters: number;
  contractorId?: string;
}

export const ordersService = {
  getOrders: async (params?: {
    status?: string;
    paymentStatus?: string;
    limit?: number;
    page?: number;
  }) => {
    const response = await api.get<ApiResponse<PaginatedResponse<Order>>>('/orders', { params });
    return response.data.data;
  },

  getOrderById: async (orderId: string) => {
    const response = await api.get<ApiResponse<Order>>(`/orders/${orderId}`);
    return response.data.data;
  },

  getOrderByDisplayId: async (displayId: string) => {
    const response = await api.get<ApiResponse<Order>>(`/orders/display/${displayId}`);
    return response.data.data;
  },

  createOrder: async (payload: CreateOrderPayload) => {
    const response = await api.post<ApiResponse<Order>>('/orders', payload);
    return response.data.data;
  },

  getOrderStats: async () => {
    const response = await api.get<ApiResponse<OrderStats>>('/orders/stats');
    return response.data.data;
  },

  updateOrderStatus: async (orderId: string, status: string) => {
    const response = await api.patch<ApiResponse<Order>>(`/orders/${orderId}/status`, { status });
    return response.data.data;
  },
};
