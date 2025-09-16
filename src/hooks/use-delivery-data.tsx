import { useState, useCallback, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { DeliveryMetrics, TimeRange } from '@/lib/types';
import { AnalyticsAPI } from '@/lib/api/analytics';
import { useErrorHandling } from './use-error-handling';

export interface DeliveryFilters {
  dateRange?: TimeRange;
  customerId?: string;
  salespersonId?: string;
  routeId?: string;
}

export interface UseDeliveryDataOptions {
  filters?: DeliveryFilters;
  autoRefresh?: boolean;
  refreshInterval?: number;
}

export interface UseDeliveryDataReturn {
  // Delivery metrics
  data: DeliveryMetrics | undefined;
  loading: boolean;
  error: Error | null;

  // Filter state
  filters: DeliveryFilters;
  setFilters: (filters: DeliveryFilters) => void;
  clearFilters: () => void;

  // Actions
  refetch: () => Promise<void>;

  // Real-time updates
  lastUpdated: Date | undefined;
  isStale: boolean;
}

const QUERY_KEYS = {
  deliveryMetrics: (filters?: DeliveryFilters) =>
    ['delivery', 'metrics', filters],
} as const;

export function useDeliveryDataBROKEN(options: UseDeliveryDataOptions = {}): UseDeliveryDataReturn {
  const {
    filters: initialFilters = {},
    autoRefresh = true,
    refreshInterval = 60000, // 1 minute
  } = options;

  const queryClient = useQueryClient();
  // const { handleError } = useErrorHandling();

  // Filter state management
  const [filters, setFiltersState] = useState<DeliveryFilters>(initialFilters);

  const setFilters = useCallback((newFilters: DeliveryFilters) => {
    setFiltersState(newFilters);
  }, []);

  const clearFilters = useCallback(() => {
    setFiltersState({});
  }, []);

  // Delivery metrics query
  const {
    data: response,
    isLoading: loading,
    error,
    refetch: refetchQuery,
    dataUpdatedAt,
  } = useQuery({
    queryKey: QUERY_KEYS.deliveryMetrics(filters),
    queryFn: async () => {
      const response = await AnalyticsAPI.getDeliveryMetrics(filters);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch delivery metrics');
      }
      return response;
    },
    staleTime: 3 * 60 * 1000, // 3 minutes
    refetchInterval: autoRefresh ? refreshInterval : false,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  // Refetch function
  const refetch = useCallback(async () => {
    await refetchQuery();
  }, [refetchQuery]);

  // Computed values
  const data = response?.data;

  const lastUpdated = useMemo(() => {
    return dataUpdatedAt ? new Date(dataUpdatedAt) : undefined;
  }, [dataUpdatedAt]);

  const isStale = useMemo(() => {
    if (!lastUpdated) return false;
    return Date.now() - lastUpdated.getTime() > refreshInterval * 2;
  }, [lastUpdated, refreshInterval]);

  return {
    // Data
    data,
    loading,
    error,

    // Filters
    filters,
    setFilters,
    clearFilters,

    // Actions
    refetch,

    // Real-time updates
    lastUpdated,
    isStale,
  };
}