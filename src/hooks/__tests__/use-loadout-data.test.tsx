import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useLoadoutData, useLoadout, useLoadoutStatusCounts } from '../use-loadout-data';
import { LoadoutAPI } from '@/lib/api/loadouts';
import { AnalyticsAPI } from '@/lib/api/analytics';
import { LoadoutStatus } from '@/lib/types';

import { vi } from 'vitest';

// Mock the API modules
vi.mock('@/lib/api/loadouts');
vi.mock('@/lib/api/analytics');
vi.mock('../use-error-handling', () => ({
  useErrorHandling: () => ({
    handleError: vi.fn(),
  }),
}));

const mockedLoadoutAPI = LoadoutAPI as any;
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

describe('useLoadoutData', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch loadouts and status breakdown successfully', async () => {
    const mockLoadouts = [
      {
        id: '1',
        loadoutNumber: 'L001',
        status: LoadoutStatus.DELIVERED,
        createdAt: new Date(),
        customer: { id: '1', name: 'Test Customer' },
        items: [],
        invoice: { id: '1', amount: 100 },
        delivery: { id: '1', status: 'delivered' },
        salesperson: { id: '1', name: 'Test Sales' },
      },
    ];

    const mockStatusBreakdown = [
      {
        status: LoadoutStatus.DELIVERED,
        count: 5,
        percentage: 50,
        trend: 10,
      },
    ];

    mockedLoadoutAPI.getLoadouts.mockResolvedValue({
      success: true,
      data: mockLoadouts,
      meta: { total: 1 },
    });

    mockedAnalyticsAPI.getLoadoutStatusBreakdown.mockResolvedValue({
      success: true,
      data: mockStatusBreakdown,
    });

    const { result } = renderHook(() => useLoadoutData(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.loadoutsLoading).toBe(false);
    });

    expect(result.current.loadouts).toEqual(mockLoadouts);
    expect(result.current.statusBreakdown).toEqual(mockStatusBreakdown);
    expect(result.current.totalCount).toBe(1);
  });

  it('should handle API errors gracefully', async () => {
    mockedLoadoutAPI.getLoadouts.mockResolvedValue({
      success: false,
      error: { message: 'API Error' },
    });

    const { result } = renderHook(() => useLoadoutData(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.loadoutsError).toBeTruthy();
    });

    expect(result.current.loadoutsError?.message).toBe('API Error');
    expect(result.current.loadouts).toBeUndefined();
  });

  it('should update filters correctly', async () => {
    const { result } = renderHook(() => useLoadoutData(), {
      wrapper: createWrapper(),
    });

    const newFilters = {
      status: LoadoutStatus.DELIVERED,
      customerId: '123',
    };

    result.current.setFilters(newFilters);

    expect(result.current.filters).toEqual(newFilters);
  });

  it('should clear filters correctly', async () => {
    const { result } = renderHook(() => useLoadoutData({
      filters: { status: LoadoutStatus.DELIVERED },
    }), {
      wrapper: createWrapper(),
    });

    result.current.clearFilters();

    expect(result.current.filters).toEqual({});
  });
});

describe('useLoadout', () => {
  it('should fetch single loadout successfully', async () => {
    const mockLoadout = {
      id: '1',
      loadoutNumber: 'L001',
      status: LoadoutStatus.DELIVERED,
      createdAt: new Date(),
      customer: { id: '1', name: 'Test Customer' },
      items: [],
      invoice: { id: '1', amount: 100 },
      delivery: { id: '1', status: 'delivered' },
      salesperson: { id: '1', name: 'Test Sales' },
    };

    mockedLoadoutAPI.getLoadout.mockResolvedValue({
      success: true,
      data: mockLoadout,
    });

    const { result } = renderHook(() => useLoadout('1'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data).toEqual(mockLoadout);
  });

  it('should not fetch when id is empty', () => {
    const { result } = renderHook(() => useLoadout(''), {
      wrapper: createWrapper(),
    });

    expect(mockedLoadoutAPI.getLoadout).not.toHaveBeenCalled();
    expect(result.current.data).toBeUndefined();
  });
});

describe('useLoadoutStatusCounts', () => {
  it('should fetch status counts successfully', async () => {
    const mockStatusCounts = {
      [LoadoutStatus.CREATED]: 10,
      [LoadoutStatus.IN_PROGRESS]: 5,
      [LoadoutStatus.DELIVERED]: 15,
      [LoadoutStatus.CANCELLED]: 2,
    };

    mockedLoadoutAPI.getLoadoutsByStatus.mockResolvedValue({
      success: true,
      data: mockStatusCounts,
    });

    const { result } = renderHook(() => useLoadoutStatusCounts(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data).toEqual(mockStatusCounts);
  });

  it('should handle date range parameter', async () => {
    const dateRange = {
      start: new Date('2024-01-01'),
      end: new Date('2024-01-31'),
    };

    mockedLoadoutAPI.getLoadoutsByStatus.mockResolvedValue({
      success: true,
      data: {},
    });

    renderHook(() => useLoadoutStatusCounts(dateRange), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(mockedLoadoutAPI.getLoadoutsByStatus).toHaveBeenCalledWith(dateRange);
    });
  });
});