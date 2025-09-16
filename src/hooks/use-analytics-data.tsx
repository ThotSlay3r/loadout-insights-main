import React, { useState, useCallback, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AnalyticsAPI } from '@/lib/api/analytics';
import {
    DashboardMetrics,
    SKUPerformance,
    DeliveryMetrics,
    RevenueData,
    TimeRange
} from '@/lib/types';
import { useErrorHandling } from './use-error-handling';

export interface AnalyticsFilters {
    dateRange?: TimeRange;
    customerId?: string;
    salespersonId?: string;
    category?: string;
}

export interface AnalyticsDataOptions {
    filters?: AnalyticsFilters;
    autoRefresh?: boolean;
    refreshInterval?: number;
    enableRealTimeUpdates?: boolean;
}

export interface UseAnalyticsDataReturn {
    // Dashboard metrics
    dashboardMetrics: DashboardMetrics | undefined;
    dashboardLoading: boolean;
    dashboardError: Error | null;

    // Top SKUs
    topSKUs: SKUPerformance[] | undefined;
    skusLoading: boolean;
    skusError: Error | null;

    // Delivery metrics
    deliveryMetrics: DeliveryMetrics | undefined;
    deliveryLoading: boolean;
    deliveryError: Error | null;

    // Revenue data
    revenueData: RevenueData[] | undefined;
    revenueLoading: boolean;
    revenueError: Error | null;

    // Filter state
    filters: AnalyticsFilters;
    setFilters: (filters: AnalyticsFilters) => void;
    clearFilters: () => void;

    // Actions
    refetchDashboard: () => Promise<void>;
    refetchSKUs: () => Promise<void>;
    refetchDelivery: () => Promise<void>;
    refetchRevenue: () => Promise<void>;
    refetchAll: () => Promise<void>;

    // Real-time updates
    lastUpdated: Date | undefined;
    isStale: boolean;
}

const QUERY_KEYS = {
    dashboardMetrics: (filters?: AnalyticsFilters) =>
        ['analytics', 'dashboard', filters],
    topSKUs: (limit: number, sortBy: string, filters?: AnalyticsFilters) =>
        ['analytics', 'top-skus', limit, sortBy, filters],
    deliveryMetrics: (filters?: AnalyticsFilters) =>
        ['analytics', 'delivery', filters],
    revenueData: (period: string, filters?: AnalyticsFilters) =>
        ['analytics', 'revenue', period, filters],
    dashboardUpdates: (lastUpdated?: Date) =>
        ['analytics', 'updates', lastUpdated],
} as const;

export function useAnalyticsDataBROKEN(options: AnalyticsDataOptions = {}): UseAnalyticsDataReturn {
    const {
        filters: initialFilters = {},
        autoRefresh = true,
        refreshInterval = 60000, // 1 minute
        enableRealTimeUpdates = true,
    } = options;

    const queryClient = useQueryClient();
    const { setError } = useErrorHandling();

    // Filter state management
    const [filters, setFiltersState] = useState<AnalyticsFilters>(initialFilters);

    const setFilters = useCallback((newFilters: AnalyticsFilters) => {
        setFiltersState(newFilters);
    }, []);

    const clearFilters = useCallback(() => {
        setFiltersState({});
    }, []);

    // Dashboard metrics query
    const {
        data: dashboardResponse,
        isLoading: dashboardLoading,
        error: dashboardError,
        refetch: refetchDashboardQuery,
        dataUpdatedAt: dashboardUpdatedAt,
    } = useQuery({
        queryKey: QUERY_KEYS.dashboardMetrics(filters),
        queryFn: async () => {
            const response = await AnalyticsAPI.getDashboardMetrics(filters);
            if (!response.success) {
                throw new Error(response.error?.message || 'Failed to fetch dashboard metrics');
            }
            return response;
        },
        staleTime: 2 * 60 * 1000, // 2 minutes
        refetchInterval: autoRefresh ? refreshInterval : false,
        retry: 3,
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    });

    // Top SKUs query
    const {
        data: skusResponse,
        isLoading: skusLoading,
        error: skusError,
        refetch: refetchSKUsQuery,
    } = useQuery({
        queryKey: QUERY_KEYS.topSKUs(10, 'revenue', filters),
        queryFn: async () => {
            const response = await AnalyticsAPI.getTopSKUs(10, 'revenue', filters);
            if (!response.success) {
                throw new Error(response.error?.message || 'Failed to fetch top SKUs');
            }
            return response;
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
        refetchInterval: autoRefresh ? refreshInterval * 2 : false, // Less frequent updates
        retry: 3,
    });

    // Delivery metrics query
    const {
        data: deliveryResponse,
        isLoading: deliveryLoading,
        error: deliveryError,
        refetch: refetchDeliveryQuery,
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
    });

    // Revenue data query
    const {
        data: revenueResponse,
        isLoading: revenueLoading,
        error: revenueError,
        refetch: refetchRevenueQuery,
    } = useQuery({
        queryKey: QUERY_KEYS.revenueData('month', filters),
        queryFn: async () => {
            const response = await AnalyticsAPI.getRevenueData('month', filters);
            if (!response.success) {
                throw new Error(response.error?.message || 'Failed to fetch revenue data');
            }
            return response;
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
        refetchInterval: autoRefresh ? refreshInterval * 2 : false,
        retry: 3,
    });

    // Real-time updates query (only if enabled)
    const lastUpdated = useMemo(() => {
        return new Date(Math.max(
            dashboardUpdatedAt || 0,
            Date.now() - (10 * 60 * 1000) // Default to 10 minutes ago if no data
        ));
    }, [dashboardUpdatedAt]);

    const { data: updatesResponse } = useQuery({
        queryKey: QUERY_KEYS.dashboardUpdates(lastUpdated),
        queryFn: async () => {
            const response = await AnalyticsAPI.getDashboardUpdates(lastUpdated);
            if (!response.success) {
                throw new Error(response.error?.message || 'Failed to fetch updates');
            }
            return response;
        },
        enabled: enableRealTimeUpdates && !!lastUpdated,
        refetchInterval: 30000, // Check for updates every 30 seconds
        staleTime: 0, // Always consider stale for real-time updates
        retry: 1, // Don't retry aggressively for real-time updates
    });

    // Handle real-time updates using useEffect instead of onSuccess
    React.useEffect(() => {
        if (updatesResponse?.data && Object.keys(updatesResponse.data).length > 0) {
            queryClient.setQueryData(
                QUERY_KEYS.dashboardMetrics(filters),
                (oldData: any) => {
                    if (!oldData?.data) return oldData;
                    return {
                        ...oldData,
                        data: {
                            ...oldData.data,
                            ...updatesResponse.data,
                        },
                    };
                }
            );
        }
    }, [updatesResponse, queryClient, filters]);

    // Refetch functions
    const refetchDashboard = useCallback(async () => {
        await refetchDashboardQuery();
    }, [refetchDashboardQuery]);

    const refetchSKUs = useCallback(async () => {
        await refetchSKUsQuery();
    }, [refetchSKUsQuery]);

    const refetchDelivery = useCallback(async () => {
        await refetchDeliveryQuery();
    }, [refetchDeliveryQuery]);

    const refetchRevenue = useCallback(async () => {
        await refetchRevenueQuery();
    }, [refetchRevenueQuery]);

    const refetchAll = useCallback(async () => {
        await Promise.all([
            refetchDashboard(),
            refetchSKUs(),
            refetchDelivery(),
            refetchRevenue(),
        ]);
    }, [refetchDashboard, refetchSKUs, refetchDelivery, refetchRevenue]);

    // Computed values
    const dashboardMetrics = dashboardResponse?.data;
    const topSKUs = skusResponse?.data;
    const deliveryMetrics = deliveryResponse?.data;
    const revenueData = revenueResponse?.data;

    // Check if data is stale (older than refresh interval)
    const isStale = useMemo(() => {
        if (!lastUpdated) return false;
        return Date.now() - lastUpdated.getTime() > refreshInterval * 2;
    }, [lastUpdated, refreshInterval]);

    return {
        // Data
        dashboardMetrics,
        dashboardLoading,
        dashboardError,
        topSKUs,
        skusLoading,
        skusError,
        deliveryMetrics,
        deliveryLoading,
        deliveryError,
        revenueData,
        revenueLoading,
        revenueError,

        // Filters
        filters,
        setFilters,
        clearFilters,

        // Actions
        refetchDashboard,
        refetchSKUs,
        refetchDelivery,
        refetchRevenue,
        refetchAll,

        // Real-time updates
        lastUpdated,
        isStale,
    };
}

// Hook for SKU performance with custom parameters
export function useSKUPerformance(
    limit: number = 10,
    sortBy: 'quantity' | 'frequency' | 'revenue' = 'revenue',
    filters?: AnalyticsFilters
) {
    return useQuery({
        queryKey: QUERY_KEYS.topSKUs(limit, sortBy, filters),
        queryFn: async () => {
            const response = await AnalyticsAPI.getTopSKUs(limit, sortBy, filters);
            if (!response.success) {
                throw new Error(response.error?.message || 'Failed to fetch SKU performance');
            }
            return response.data;
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
        retry: 3,
    });
}

// Hook for revenue data with custom period
export function useRevenueData(
    period: 'day' | 'week' | 'month' | 'quarter' = 'month',
    filters?: AnalyticsFilters
) {
    return useQuery({
        queryKey: QUERY_KEYS.revenueData(period, filters),
        queryFn: async () => {
            const response = await AnalyticsAPI.getRevenueData(period, filters);
            if (!response.success) {
                throw new Error(response.error?.message || 'Failed to fetch revenue data');
            }
            return response.data;
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
        retry: 3,
    });
}