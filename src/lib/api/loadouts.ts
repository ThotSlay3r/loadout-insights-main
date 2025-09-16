import { apiClient } from './base';
import { Loadout, LoadoutStatus, APIResponse, TimeRange } from '../types';

export interface LoadoutFilters {
  status?: LoadoutStatus;
  customerId?: string;
  salespersonId?: string;
  dateRange?: TimeRange;
  search?: string;
}

export interface LoadoutListParams extends LoadoutFilters {
  page?: number;
  limit?: number;
  sortBy?: 'createdAt' | 'deliveredAt' | 'loadoutNumber';
  sortOrder?: 'asc' | 'desc';
}

export class LoadoutAPI {
  /**
   * Fetch all loadouts with optional filtering and pagination
   */
  static async getLoadouts(params?: LoadoutListParams): Promise<APIResponse<Loadout[]>> {
    const queryParams: Record<string, any> = {};
    
    if (params) {
      if (params.status) queryParams.status = params.status;
      if (params.customerId) queryParams.customerId = params.customerId;
      if (params.salespersonId) queryParams.salespersonId = params.salespersonId;
      if (params.search) queryParams.search = params.search;
      if (params.page) queryParams.page = params.page;
      if (params.limit) queryParams.limit = params.limit;
      if (params.sortBy) queryParams.sortBy = params.sortBy;
      if (params.sortOrder) queryParams.sortOrder = params.sortOrder;
      
      if (params.dateRange) {
        queryParams.startDate = params.dateRange.start.toISOString();
        queryParams.endDate = params.dateRange.end.toISOString();
      }
    }

    return apiClient.get<Loadout[]>('/loadouts', queryParams);
  }

  /**
   * Fetch a single loadout by ID
   */
  static async getLoadout(id: string): Promise<APIResponse<Loadout>> {
    return apiClient.get<Loadout>(`/loadouts/${id}`);
  }

  /**
   * Create a new loadout
   */
  static async createLoadout(loadout: Omit<Loadout, 'id' | 'createdAt'>): Promise<APIResponse<Loadout>> {
    return apiClient.post<Loadout>('/loadouts', loadout);
  }

  /**
   * Update an existing loadout
   */
  static async updateLoadout(id: string, updates: Partial<Loadout>): Promise<APIResponse<Loadout>> {
    return apiClient.put<Loadout>(`/loadouts/${id}`, updates);
  }

  /**
   * Update loadout status
   */
  static async updateLoadoutStatus(id: string, status: LoadoutStatus): Promise<APIResponse<Loadout>> {
    return apiClient.put<Loadout>(`/loadouts/${id}/status`, { status });
  }

  /**
   * Delete a loadout
   */
  static async deleteLoadout(id: string): Promise<APIResponse<void>> {
    return apiClient.delete<void>(`/loadouts/${id}`);
  }

  /**
   * Get loadouts by status for analytics
   */
  static async getLoadoutsByStatus(dateRange?: TimeRange): Promise<APIResponse<Record<LoadoutStatus, number>>> {
    const params: Record<string, any> = {};
    if (dateRange) {
      params.startDate = dateRange.start.toISOString();
      params.endDate = dateRange.end.toISOString();
    }
    
    return apiClient.get<Record<LoadoutStatus, number>>('/loadouts/analytics/by-status', params);
  }
}