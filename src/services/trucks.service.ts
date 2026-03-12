import api from '../helpers/api';
import type { Truck, TruckStats, ApiResponse } from '../types';

export interface RegisterTruckPayload {
  registrationNumber: string;
  capacity: number;
  driverPhone?: string;
  driverId?: string;
  contractorId?: string;
  tenantId?: string;
}

export const trucksService = {
  getTrucks: async () => {
    const response = await api.get<ApiResponse<Truck[]>>('/trucks');
    return response.data.data;
  },

  getTrucksByContractor: async (contractorId: string) => {
    const response = await api.get<ApiResponse<Truck[]>>(`/trucks/contractor/${contractorId}`);
    return response.data.data;
  },

  getTruckById: async (id: string) => {
    const response = await api.get<ApiResponse<Truck>>(`/trucks/${id}`);
    return response.data.data;
  },

  getTruckStats: async (id: string) => {
    const response = await api.get<ApiResponse<TruckStats>>(`/trucks/${id}/stats`);
    return response.data.data;
  },

  registerTruck: async (payload: RegisterTruckPayload) => {
    const response = await api.post<ApiResponse<Truck>>('/trucks/register', payload);
    return response.data.data;
  },

  updateTruck: async (id: string, payload: Partial<Truck>) => {
    const response = await api.put<ApiResponse<Truck>>(`/trucks/${id}`, payload);
    return response.data.data;
  },

  deleteTruck: async (id: string) => {
    const response = await api.delete<ApiResponse<null>>(`/trucks/${id}`);
    return response.data;
  },
};
