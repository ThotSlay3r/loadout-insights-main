import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAnalyticsData, useSKUPerformance, useRevenueData } from '../use-analytics-data';
import { AnalyticsAPI } from '@/lib/api/analytics';

import { vi } from 'vitest';

// Mock the API module
vi.mock('@/lib/api/analytics');
vi.mock('../use-error-handling', () => ({
  useErrorHandling: () => ({
    handleError: vi.fn(),
  }),
}));

const mockedAnalyticsAPI = AnalyticsAPI as any;

// Test wrapper with QueryClient
const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: 0,
      },
    },
  });
  
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

describe('useAnalyticsData', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch all analytics data successfully', async () => {
    const mockDashboardMetrics = {
      totalLoadouts: 100,
      deliveredLoadouts: 80,
      inProgressLoadouts: 15,
      totalRevenue: 50000,
      averageDeliveryTime: 2.5,
      onTimeDeliveryRate: 0.85,
      topSKUs: [],
      statusBreakdown: [],
      revenueByPeriod: [],
      deliveryPerformance: [],
    };

    const mockTopSKUs = [
      {
        sku: 'SKU001',
        name: 'Product 1',
        deliveredQuantity: 100,
        deliveryFrequency: 10,
        revenue: 5000,
        trend: 15,
        category: 'Electronics',
      },
    ];

    const mockDeliveryMetrics = {
      totalDeliveries: 80,
      onTimeDeliveries: 68,
      lateDeliveries: 12,
      onTimeRate: 0.85,
      averageDeliveryTime: 2.5,
      deliveryTrends: [],
    };

    const mockRevenueData = [
      {
        period: '2024-01',
        revenue: 25000,
        loadoutCount: 50,
        averageOrderValue: 500,
      },
    ];

    mockedAnalyticsAPI.getDashboardMetrics.mockResolvedValue({
      success: true,
      data: mockDashboardMetrics,
    });

    mockedAnalyticsAPI.getTopSKUs.mockResolvedValue({
      success: true,
      data: mockTopSKUs,
    });

    mockedAnalyticsAPI.getDeliveryMetrics.mockResolvedValue({
      success: true,
      data: mockDeliveryMetrics,
    });

    mockedAnalyticsAPI.getRevenueData.mockResolvedValue({
      success: true,
      data: mockRevenueData,
    });

    const { result } = renderHook(() => useAnalyticsData(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.dashboardLoading).toBe(false);
    });

    expect(result.current.dashboardMetrics).toEqual(mockDashboardMetrics);
    expect(result.current.topSKUs).toEqual(mockTopSKUs);
    expect(result.current.deliveryMetrics).toEqual(mockDeliveryMetrics);
    expect(result.current.revenueData).toEqual(mockRevenueData);
  });

  it('should handle API errors gracefully', async () => {
    mockedAnalyticsAPI.getDashboardMetrics.mockResolvedValue({
      success: false,
      error: { message: 'Dashboard API Error' },
    });

    const { result } = renderHook(() => useAnalyticsData(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.dashboardError).toBeTruthy();
    });

    expect(result.current.dashboardError?.message).toBe('Dashboard API Error');
    expect(result.current.dashboardMetrics).toBeUndefined();
  });

  it('should update filters correctly', async () => {
    const { result } = renderHook(() => useAnalyticsData(), {
      wrapper: createWrapper(),
    });

    const newFilters = {
      customerId: '123',
      category: 'Electronics',
    };

    result.current.setFilters(newFilters);

    expect(result.current.filters).toEqual(newFilters);
  });

  it('should clear filters correctly', async () => {
    const { result } = renderHook(() => useAnalyticsData({
      filters: { customerId: '123' },
    }), {
      wrapper: createWrapper(),
    });

    result.current.clearFilters();

    expect(result.current.filters).toEqual({});
  });

  it('should refetch all data', async () => {
    mockedAnalyticsAPI.getDashboardMetrics.mockResolvedValue({
      success: true,
      data: {} as any,
    });

    mockedAnalyticsAPI.getTopSKUs.mockResolvedValue({
      success: true,
      data: [],
    });

    mockedAnalyticsAPI.getDeliveryMetrics.mockResolvedValue({
      success: true,
      data: {} as any,
    });

    mockedAnalyticsAPI.getRevenueData.mockResolvedValue({
      success: true,
      data: [],
    });

    const { result } = renderHook(() => useAnalyticsData(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.dashboardLoading).toBe(false);
    });

    // Clear mock calls from initial fetch
    vi.clearAllMocks();

    await result.current.refetchAll();

    expect(mockedAnalyticsAPI.getDashboardMetrics).toHaveBeenCalled();
    expect(mockedAnalyticsAPI.getTopSKUs).toHaveBeenCalled();
    expect(mockedAnalyticsAPI.getDeliveryMetrics).toHaveBeenCalled();
    expect(mockedAnalyticsAPI.getRevenueData).toHaveBeenCalled();
  });
});

describe('useSKUPerformance', () => {
  it('should fetch SKU performance with custom parameters', async () => {
    const mockSKUs = [
      {
        sku: 'SKU001',
        name: 'Product 1',
        deliveredQuantity: 100,
        deliveryFrequency: 10,
        revenue: 5000,
        trend: 15,
        category: 'Electronics',
      },
    ];

    mockedAnalyticsAPI.getTopSKUs.mockResolvedValue({
      success: true,
      data: mockSKUs,
    });

    const filters = { category: 'Electronics' };
    const { result } = renderHook(() => useSKUPerformance(5, 'quantity', filters), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockedAnalyticsAPI.getTopSKUs).toHaveBeenCalledWith(5, 'quantity', filters);
    expect(result.current.data).toEqual(mockSKUs);
  });
});

describe('useRevenueData', () => {
  it('should fetch revenue data with custom period', async () => {
    const mockRevenueData = [
      {
        period: '2024-01-01',
        revenue: 1000,
        loadoutCount: 10,
        averageOrderValue: 100,
      },
    ];

    mockedAnalyticsAPI.getRevenueData.mockResolvedValue({
      success: true,
      data: mockRevenueData,
    });

    const filters = { customerId: '123' };
    const { result } = renderHook(() => useRevenueData('day', filters), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockedAnalyticsAPI.getRevenueData).toHaveBeenCalledWith('day', filters);
    expect(result.current.data).toEqual(mockRevenueData);
  });
});