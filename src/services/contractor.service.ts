import api from '../helpers/api';
import type { Contractor, ApiResponse } from '../types';

export const contractorService = {
  getProfile: async (id: string) => {
    const response = await api.get<ApiResponse<Contractor>>(`/contractors/${id}`);
    return response.data.data;
  },

  updateProfile: async (id: string, payload: Partial<Contractor>) => {
    const response = await api.put<ApiResponse<Contractor>>(`/contractors/${id}`, payload);
    return response.data.data;
  },

  changePassword: async (oldPassword: string, newPassword: string) => {
    const response = await api.post<ApiResponse<{ message: string }>>('/auth/change-password', { oldPassword, newPassword });
    return response.data.data;
  },
};
