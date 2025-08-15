import axiosInstance from './axiosInstance';
import { API_ENDPOINTS } from '../config/endpoints';
import { 
  PickupAssignment, 
  PickupLocation, 
  PickupLog, 
  CreatePickupLogDto, 
  PickupFilters,
  PickupStats 
} from '../types';

class PickupService {
  // Get pickup assignments
  async getPickupAssignments(filters?: PickupFilters): Promise<PickupAssignment[]> {
    try {
      const params = new URLSearchParams();
      if (filters?.status) params.append('status', filters.status);
      if (filters?.volunteerId) params.append('volunteerId', filters.volunteerId);
      if (filters?.date) params.append('date', filters.date);

      const response = await axiosInstance.get(`${API_ENDPOINTS.PICKUPS.LIST}?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching pickup assignments:', error);
      throw error;
    }
  }

  // Get pickup assignment by ID
  async getPickupAssignmentById(id: string): Promise<PickupAssignment> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.PICKUPS.DETAILS(id)}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching pickup assignment:', error);
      throw error;
    }
  }

  // Accept pickup assignment
  async acceptPickup(id: string): Promise<PickupAssignment> {
    try {
      const response = await axiosInstance.post(`${API_ENDPOINTS.PICKUPS.DETAILS(id)}/accept`);
      return response.data;
    } catch (error) {
      console.error('Error accepting pickup:', error);
      throw error;
    }
  }

  // Start pickup journey
  async startPickup(id: string, location: { latitude: number; longitude: number }): Promise<PickupAssignment> {
    try {
      const response = await axiosInstance.post(`${API_ENDPOINTS.PICKUPS.DETAILS(id)}/start`, location);
      return response.data;
    } catch (error) {
      console.error('Error starting pickup:', error);
      throw error;
    }
  }

  // Complete pickup
  async completePickup(id: string): Promise<PickupAssignment> {
    try {
      const response = await axiosInstance.post(`${API_ENDPOINTS.PICKUPS.DETAILS(id)}/complete`);
      return response.data;
    } catch (error) {
      console.error('Error completing pickup:', error);
      throw error;
    }
  }

  // Verify pickup completion
  async verifyPickup(id: string, verificationData: CreatePickupLogDto): Promise<PickupLog> {
    try {
      const response = await axiosInstance.post(`${API_ENDPOINTS.PICKUPS.DETAILS(id)}/verify`, verificationData);
      return response.data;
    } catch (error) {
      console.error('Error verifying pickup:', error);
      throw error;
    }
  }

  // Get pickup logs
  async getPickupLogs(id: string): Promise<PickupLog[]> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.PICKUPS.DETAILS(id)}/logs`);
      return response.data;
    } catch (error) {
      console.error('Error fetching pickup logs:', error);
      throw error;
    }
  }

  // Get pickup locations
  async getPickupLocations(id: string): Promise<PickupLocation[]> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.PICKUPS.DETAILS(id)}/locations`);
      return response.data;
    } catch (error) {
      console.error('Error fetching pickup locations:', error);
      throw error;
    }
  }

  // Update pickup assignment
  async updatePickupAssignment(id: string, updateData: Partial<PickupAssignment>): Promise<PickupAssignment> {
    try {
      const response = await axiosInstance.put(`${API_ENDPOINTS.PICKUPS.DETAILS(id)}`, updateData);
      return response.data;
    } catch (error) {
      console.error('Error updating pickup assignment:', error);
      throw error;
    }
  }

  // Get pickup statistics
  async getPickupStats(): Promise<PickupStats> {
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.PICKUPS.LIST}/stats`);
      return response.data;
    } catch (error) {
      console.error('Error fetching pickup stats:', error);
      throw error;
    }
  }

  // Search pickup assignments
  async searchPickupAssignments(query: string, filters?: PickupFilters): Promise<PickupAssignment[]> {
    try {
      const params = new URLSearchParams();
      params.append('query', query);
      if (filters?.status) params.append('status', filters.status);
      if (filters?.volunteerId) params.append('volunteerId', filters.volunteerId);
      if (filters?.date) params.append('date', filters.date);

      const response = await axiosInstance.get(`${API_ENDPOINTS.PICKUPS.LIST}/search?${params}`);
      return response.data;
    } catch (error) {
      console.error('Error searching pickup assignments:', error);
      throw error;
    }
  }
}

export const pickupService = new PickupService();
export default pickupService; 