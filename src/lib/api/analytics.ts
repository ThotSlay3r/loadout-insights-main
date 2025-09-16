import { apiClient } from './base';
import { 
  APIResponse, 
  DashboardMetrics, 
  LoadoutStatusData, 
  SKUPerformance, 
  DeliveryMetrics,
  RevenueData,
  TimeRange 
} from '../types';

export interface AnalyticsFilters {
  dateRange?: TimeRange;
  customerId?: string;
  salespersonId?: string;
  category?: string;
}

export class AnalyticsAPI {
  /**
   * Get comprehensive dashboard metrics
   */
  static async getDashboardMetrics(filters?: AnalyticsFilters): Promise<APIResponse<DashboardMetrics>> {
    const params: Record<string, any> = {};
    
    if (filters) {
      if (filters.customerId) params.customerId = filters.customerId;
      if (filters.salespersonId) params.salespersonId = filters.salespersonId;
      if (filters.category) params.category = filters.category;
      
      if (filters.dateRange) {
        params.startDate = filters.dateRange.start.toISOString();
        params.endDate = filters.dateRange.end.toISOString();
      }
    }

    return apiClient.get<DashboardMetrics>('/analytics/dashboard', params);
  }

  /**
   * Get loadout status breakdown
   */
  static async getLoadoutStatusBreakdown(filters?: AnalyticsFilters): Promise<APIResponse<LoadoutStatusData[]>> {
    const params: Record<string, any> = {};
    
    if (filters) {
      if (filters.customerId) params.customerId = filters.customerId;
      if (filters.salespersonId) params.salespersonId = filters.salespersonId;
      
      if (filters.dateRange) {
        params.startDate = filters.dateRange.start.toISOString();
        params.endDate = filters.dateRange.end.toISOString();
      }
    }

    return apiClient.get<LoadoutStatusData[]>('/analytics/loadout-status', params);
  }

  /**
   * Get top performing SKUs
   */
  static async getTopSKUs(
    limit: number = 10, 
    sortBy: 'quantity' | 'frequency' | 'revenue' = 'revenue',
    filters?: AnalyticsFilters
  ): Promise<APIResponse<SKUPerformance[]>> {
    const params: Record<string, any> = {
      limit,
      sortBy
    };
    
    if (filters) {
      if (filters.customerId) params.customerId = filters.customerId;
      if (filters.salespersonId) params.salespersonId = filters.salespersonId;
      if (filters.category) params.category = filters.category;
      
      if (filters.dateRange) {
        params.startDate = filters.dateRange.start.toISOString();
        params.endDate = filters.dateRange.end.toISOString();
      }
    }

    return apiClient.get<SKUPerformance[]>('/analytics/top-skus', params);
  }

  /**
   * Get delivery performance metrics
   */
  static async getDeliveryMetrics(filters?: AnalyticsFilters): Promise<APIResponse<DeliveryMetrics>> {
    const params: Record<string, any> = {};
    
    if (filters) {
      if (filters.customerId) params.customerId = filters.customerId;
      if (filters.salespersonId) params.salespersonId = filters.salespersonId;
      
      if (filters.dateRange) {
        params.startDate = filters.dateRange.start.toISOString();
        params.endDate = filters.dateRange.end.toISOString();
      }
    }

    return apiClient.get<DeliveryMetrics>('/analytics/delivery-performance', params);
  }

  /**
   * Get revenue data over time
   */
  static async getRevenueData(
    period: 'day' | 'week' | 'month' | 'quarter' = 'month',
    filters?: AnalyticsFilters
  ): Promise<APIResponse<RevenueData[]>> {
    const params: Record<string, any> = { period };
    
    if (filters) {
      if (filters.customerId) params.customerId = filters.customerId;
      if (filters.salespersonId) params.salespersonId = filters.salespersonId;
      if (filters.category) params.category = filters.category;
      
      if (filters.dateRange) {
        params.startDate = filters.dateRange.start.toISOString();
        params.endDate = filters.dateRange.end.toISOString();
      }
    }

    return apiClient.get<RevenueData[]>('/analytics/revenue', params);
  }

  /**
   * Get SKU performance by category
   */
  static async getSKUPerformanceByCategory(filters?: AnalyticsFilters): Promise<APIResponse<Record<string, SKUPerformance[]>>> {
    const params: Record<string, any> = {};
    
    if (filters) {
      if (filters.customerId) params.customerId = filters.customerId;
      if (filters.salespersonId) params.salespersonId = filters.salespersonId;
      
      if (filters.dateRange) {
        params.startDate = filters.dateRange.start.toISOString();
        params.endDate = filters.dateRange.end.toISOString();
      }
    }

    return apiClient.get<Record<string, SKUPerformance[]>>('/analytics/sku-by-category', params);
  }

  /**
   * Get real-time dashboard updates
   */
  static async getDashboardUpdates(lastUpdated?: Date): Promise<APIResponse<Partial<DashboardMetrics>>> {
    const params: Record<string, any> = {};
    
    if (lastUpdated) {
      params.since = lastUpdated.toISOString();
    }

    return apiClient.get<Partial<DashboardMetrics>>('/analytics/updates', params);
  }
}