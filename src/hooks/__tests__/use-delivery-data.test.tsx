import { renderHook, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useDeliveryData } from '../use-delivery-data';
import { MockAPI } from '@/lib/api/mockApi';
import { DeliveryMetrics } from '@/lib/types';

// Mock the MockAPI
vi.mock('@/lib/api/mockApi', () => ({
  MockAPI: {
    getDeliveryMetrics: vi.fn(),
  },
}));

const mockDeliveryMetrics: DeliveryMetrics[] = [
  {
    totalDeliveries: 100,
    onTimeDeliveries: 90,
    lateDeliveries: 10,
    onTimeRate: 90.0,
    averageDeliveryTime: 2.1,
    deliveryTrends: [
      {
        period: '2024-01-01',
        onTimeCount: 45,
        lateCount: 5,
        averageTime: 2.2,
      },
      {
        period: '2024-01-08',
        onTimeCount: 45,
        lateCount: 5,
        averageTime: 2.0,
      },
    ],
  },
];

describe('useDeliveryData', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches delivery data successfully', async () => {
    const mockResponse = {
      success: true,
      data: mockDeliveryMetrics,
      meta: { total: 1, page: 1, limit: 50 },
    };

    vi.mocked(MockAPI.getDeliveryMetrics).mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useDeliveryData());

    // Initially loading
    expect(result.current.loading).toBe(true);
    expect(result.current.data).toEqual([]);
    expect(result.current.error).toBe(null);

    // Wait for data to load
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual(mockDeliveryMetrics);
    expect(result.current.error).toBe(null);
    expect(MockAPI.getDeliveryMetrics).toHaveBeenCalledWith(undefined);
  });

  it('handles API errors gracefully', async () => {
    const errorMessage = 'Network error';
    vi.mocked(MockAPI.getDeliveryMetrics).mockRejectedValue(new Error(errorMessage));

    const { result } = renderHook(() => useDeliveryData());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual([]);
    expect(result.current.error).toBe(errorMessage);
  });

  it('handles API response errors', async () => {
    const mockResponse = {
      success: false,
      data: [],
      meta: { total: 0, page: 1, limit: 50 },
    };

    vi.mocked(MockAPI.getDeliveryMetrics).mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useDeliveryData());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual([]);
    expect(result.current.error).toBe('Failed to fetch delivery data');
  });

  it('passes time range to API call', async () => {
    const mockResponse = {
      success: true,
      data: mockDeliveryMetrics,
      meta: { total: 1, page: 1, limit: 50 },
    };

    vi.mocked(MockAPI.getDeliveryMetrics).mockResolvedValue(mockResponse);

    const timeRange = {
      start: new Date('2024-01-01'),
      end: new Date('2024-01-31'),
    };

    renderHook(() => useDeliveryData({ timeRange }));

    await waitFor(() => {
      expect(MockAPI.getDeliveryMetrics).toHaveBeenCalledWith(timeRange);
    });
  });

  it('refetches data when refetch is called', async () => {
    const mockResponse = {
      success: true,
      data: mockDeliveryMetrics,
      meta: { total: 1, page: 1, limit: 50 },
    };

    vi.mocked(MockAPI.getDeliveryMetrics).mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useDeliveryData());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Clear the mock to verify refetch calls
    vi.clearAllMocks();

    // Call refetch
    await result.current.refetch();

    expect(MockAPI.getDeliveryMetrics).toHaveBeenCalledTimes(1);
  });

  it('refetches data when time range changes', async () => {
    const mockResponse = {
      success: true,
      data: mockDeliveryMetrics,
      meta: { total: 1, page: 1, limit: 50 },
    };

    vi.mocked(MockAPI.getDeliveryMetrics).mockResolvedValue(mockResponse);

    const initialTimeRange = {
      start: new Date('2024-01-01'),
      end: new Date('2024-01-31'),
    };

    const { rerender } = renderHook(
      ({ timeRange }) => useDeliveryData({ timeRange }),
      { initialProps: { timeRange: initialTimeRange } }
    );

    await waitFor(() => {
      expect(MockAPI.getDeliveryMetrics).toHaveBeenCalledWith(initialTimeRange);
    });

    // Clear the mock and change time range
    vi.clearAllMocks();

    const newTimeRange = {
      start: new Date('2024-02-01'),
      end: new Date('2024-02-29'),
    };

    rerender({ timeRange: newTimeRange });

    await waitFor(() => {
      expect(MockAPI.getDeliveryMetrics).toHaveBeenCalledWith(newTimeRange);
    });
  });

  it('sets up refresh interval when provided', async () => {
    const setIntervalSpy = vi.spyOn(global, 'setInterval');

    const mockResponse = {
      success: true,
      data: mockDeliveryMetrics,
      meta: { total: 1, page: 1, limit: 50 },
    };

    vi.mocked(MockAPI.getDeliveryMetrics).mockResolvedValue(mockResponse);

    renderHook(() => useDeliveryData({ refreshInterval: 5000 }));

    // Wait for initial load
    await waitFor(() => {
      expect(MockAPI.getDeliveryMetrics).toHaveBeenCalledTimes(1);
    });

    // Verify setInterval was called with correct interval
    expect(setIntervalSpy).toHaveBeenCalledWith(expect.any(Function), 5000);

    setIntervalSpy.mockRestore();
  });

  it('cleans up refresh interval on unmount', () => {
    vi.useFakeTimers();
    const clearIntervalSpy = vi.spyOn(global, 'clearInterval');

    const { unmount } = renderHook(() => useDeliveryData({ refreshInterval: 5000 }));

    unmount();

    expect(clearIntervalSpy).toHaveBeenCalled();

    vi.useRealTimers();
  });

  it('handles non-Error exceptions', async () => {
    vi.mocked(MockAPI.getDeliveryMetrics).mockRejectedValue('String error');

    const { result } = renderHook(() => useDeliveryData());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe('An error occurred');
  });
});