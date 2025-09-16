import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AnalyticsAPI } from '../analytics';

// Mock the apiClient
vi.mock('../base', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

// Import the mocked apiClient
import { apiClient } from '../base';
const mockApiClient = vi.mocked(apiClient);

describe('AnalyticsAPI', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getDashboardMetrics', () => {
    it('should fetch dashboard metrics without filters', async () => {
      const mockMetrics = {
        totalLoadouts: 200,
        deliveredLoadouts: 150,
        inProgressLoadouts: 45,
        totalRevenue: 50000.00,
        averageDeliveryTime: 2.5,
        onTimeDeliveryRate: 92.5,
        topSKUs: [],
        statusBreakdown: [],
        revenueByPeriod: [],
        deliveryPerformance: [],
      };

      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: mockMetrics,
      });

      const result = await AnalyticsAPI.getDashboardMetrics();

      expect(mockApiClient.get).toHaveBeenCalledWith('/analytics/dashboard', {});
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockMetrics);
    });

    it('should fetch dashboard metrics with filters', async () => {
      const filters = {
        customerId: 'cust-1',
        salespersonId: 'sales-1',
        category: 'Electronics',
        dateRange: {
          start: new Date('2024-01-01'),
          end: new Date('2024-01-31'),
        },
      };

      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: {},
      });

      await AnalyticsAPI.getDashboardMetrics(filters);

      expect(mockApiClient.get).toHaveBeenCalledWith('/analytics/dashboard', {
        customerId: 'cust-1',
        salespersonId: 'sales-1',
        category: 'Electronics',
        startDate: '2024-01-01T00:00:00.000Z',
        endDate: '2024-01-31T00:00:00.000Z',
      });
    });
  });

  describe('getLoadoutStatusBreakdown', () => {
    it('should fetch loadout status breakdown', async () => {
      const mockStatusData = [
        { status: 'created', count: 50, percentage: 25.0, trend: 5.2 },
        { status: 'delivered', count: 150, percentage: 75.0, trend: -2.1 },
      ];

      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: mockStatusData,
      });

      const result = await AnalyticsAPI.getLoadoutStatusBreakdown();

      expect(mockApiClient.get).toHaveBeenCalledWith('/analytics/loadout-status', {});
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockStatusData);
    });

    it('should fetch loadout status breakdown with filters', async () => {
      const filters = {
        customerId: 'cust-1',
        dateRange: {
          start: new Date('2024-01-01'),
          end: new Date('2024-01-31'),
        },
      };

      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: [],
      });

      await AnalyticsAPI.getLoadoutStatusBreakdown(filters);

      expect(mockApiClient.get).toHaveBeenCalledWith('/analytics/loadout-status', {
        customerId: 'cust-1',
        startDate: '2024-01-01T00:00:00.000Z',
        endDate: '2024-01-31T00:00:00.000Z',
      });
    });
  });

  describe('getTopSKUs', () => {
    it('should fetch top SKUs with default parameters', async () => {
      const mockSKUs = [
        {
          sku: 'SKU-001',
          name: 'Premium Widget',
          deliveredQuantity: 500,
          deliveryFrequency: 25,
          revenue: 12500.00,
          trend: 8.5,
          category: 'Electronics',
        },
      ];

      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: mockSKUs,
      });

      const result = await AnalyticsAPI.getTopSKUs();

      expect(mockApiClient.get).toHaveBeenCalledWith('/analytics/top-skus', {
        limit: 10,
        sortBy: 'revenue',
      });
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockSKUs);
    });

    it('should fetch top SKUs with custom parameters and filters', async () => {
      const filters = {
        category: 'Electronics',
        dateRange: {
          start: new Date('2024-01-01'),
          end: new Date('2024-01-31'),
        },
      };

      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: [],
      });

      await AnalyticsAPI.getTopSKUs(20, 'quantity', filters);

      expect(mockApiClient.get).toHaveBeenCalledWith('/analytics/top-skus', {
        limit: 20,
        sortBy: 'quantity',
        category: 'Electronics',
        startDate: '2024-01-01T00:00:00.000Z',
        endDate: '2024-01-31T00:00:00.000Z',
      });
    });
  });

  describe('getDeliveryMetrics', () => {
    it('should fetch delivery metrics', async () => {
      const mockDeliveryMetrics = {
        totalDeliveries: 150,
        onTimeDeliveries: 135,
        lateDeliveries: 15,
        onTimeRate: 90.0,
        averageDeliveryTime: 2.3,
        deliveryTrends: [],
      };

      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: mockDeliveryMetrics,
      });

      const result = await AnalyticsAPI.getDeliveryMetrics();

      expect(mockApiClient.get).toHaveBeenCalledWith('/analytics/delivery-performance', {});
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockDeliveryMetrics);
    });
  });

  describe('getRevenueData', () => {
    it('should fetch revenue data with default period', async () => {
      const mockRevenueData = [
        {
          period: '2024-01',
          revenue: 15000.00,
          loadoutCount: 50,
          averageOrderValue: 300.00,
        },
      ];

      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: mockRevenueData,
      });

      const result = await AnalyticsAPI.getRevenueData();

      expect(mockApiClient.get).toHaveBeenCalledWith('/analytics/revenue', {
        period: 'month',
      });
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockRevenueData);
    });

    it('should fetch revenue data with custom period and filters', async () => {
      const filters = {
        customerId: 'cust-1',
        dateRange: {
          start: new Date('2024-01-01'),
          end: new Date('2024-01-31'),
        },
      };

      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: [],
      });

      await AnalyticsAPI.getRevenueData('week', filters);

      expect(mockApiClient.get).toHaveBeenCalledWith('/analytics/revenue', {
        period: 'week',
        customerId: 'cust-1',
        startDate: '2024-01-01T00:00:00.000Z',
        endDate: '2024-01-31T00:00:00.000Z',
      });
    });
  });

  describe('getSKUPerformanceByCategory', () => {
    it('should fetch SKU performance by category', async () => {
      const mockCategoryData = {
        Electronics: [
          { sku: 'SKU-001', name: 'Widget', deliveredQuantity: 100, deliveryFrequency: 10, revenue: 1000, trend: 5, category: 'Electronics' },
        ],
        Clothing: [
          { sku: 'SKU-002', name: 'Shirt', deliveredQuantity: 50, deliveryFrequency: 5, revenue: 500, trend: -2, category: 'Clothing' },
        ],
      };

      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: mockCategoryData,
      });

      const result = await AnalyticsAPI.getSKUPerformanceByCategory();

      expect(mockApiClient.get).toHaveBeenCalledWith('/analytics/sku-by-category', {});
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockCategoryData);
    });
  });

  describe('getDashboardUpdates', () => {
    it('should fetch dashboard updates without timestamp', async () => {
      const mockUpdates = {
        totalLoadouts: 205,
        deliveredLoadouts: 155,
      };

      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: mockUpdates,
      });

      const result = await AnalyticsAPI.getDashboardUpdates();

      expect(mockApiClient.get).toHaveBeenCalledWith('/analytics/updates', {});
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockUpdates);
    });

    it('should fetch dashboard updates with timestamp', async () => {
      const lastUpdated = new Date('2024-01-15T10:00:00Z');

      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: {},
      });

      await AnalyticsAPI.getDashboardUpdates(lastUpdated);

      expect(mockApiClient.get).toHaveBeenCalledWith('/analytics/updates', {
        since: '2024-01-15T10:00:00.000Z',
      });
    });
  });
});