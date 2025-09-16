import { useState, useCallback, useMemo } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { LoadoutAPI } from '@/lib/api/loadouts';
import { AnalyticsAPI } from '@/lib/api/analytics';
import { Loadout, LoadoutStatus, TimeRange, LoadoutStatusData } from '@/lib/types';
import { useErrorHandling } from './use-error-handling';


export interface LoadoutFilters {
    status?: LoadoutStatus;
    customerId?: string;
    salespersonId?: string;
    dateRange?: TimeRange;
    search?: string;
}

export interface LoadoutDataOptions {
    filters?: LoadoutFilters;
    pagination?: {
        page: number;
        limit: number;
    };
    sorting?: {
        sortBy: 'createdAt' | 'deliveredAt' | 'loadoutNumber';
        sortOrder: 'asc' | 'desc';
    };
    autoRefresh?: boolean;
    refreshInterval?: number;
}

export interface UseLoadoutDataReturn {
    // Loadouts data
    loadouts: Loadout[] | undefined;
    loadoutsLoading: boolean;
    loadoutsError: Error | null;

    // Status breakdown data
    statusBreakdown: LoadoutStatusData[] | undefined;
    statusLoading: boolean;
    statusError: Error | null;

    // Pagination info
    totalCount: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;

    // Filter state
    filters: LoadoutFilters;
    setFilters: (filters: LoadoutFilters) => void;
    clearFilters: () => void;

    // Actions
    refetchLoadouts: () => Promise<void>;
    refetchStatus: () => Promise<void>;
    refetchAll: () => Promise<void>;

    // Mutations
    updateLoadoutStatus: (id: string, status: LoadoutStatus) => Promise<void>;
    deleteLoadout: (id: string) => Promise<void>;

    // Real-time updates
    lastUpdated: Date | undefined;
    isStale: boolean;
}

const QUERY_KEYS = {
    loadouts: (filters?: LoadoutFilters, pagination?: any, sorting?: any) =>
        ['loadouts', filters, pagination, sorting],
    statusBreakdown: (dateRange?: TimeRange) =>
        ['loadout-status-breakdown', dateRange],
    loadout: (id: string) => ['loadout', id],
} as const;

export function useLoadoutDataBROKEN(options: LoadoutDataOptions = {}): UseLoadoutDataReturn {
    const {
        filters: initialFilters = {},
        pagination = { page: 1, limit: 20 },
        sorting = { sortBy: 'createdAt', sortOrder: 'desc' },
        autoRefresh = false,
        refreshInterval = 30000, // 30 seconds
    } = options;

    const queryClient = useQueryClient();

    // Filter state management
    const [filters, setFiltersState] = useState<LoadoutFilters>(initialFilters);

    const setFilters = useCallback((newFilters: LoadoutFilters) => {
        setFiltersState(newFilters);
    }, []);

    const clearFilters = useCallback(() => {
        setFiltersState({});
    }, []);

    // Query parameters
    const queryParams = useMemo(() => ({
        ...filters,
        ...pagination,
        ...sorting,
    }), [filters, pagination, sorting]);

    // Loadouts query
    const {
        data: loadoutsResponse,
        isLoading: loadoutsLoading,
        error: loadoutsError,
        refetch: refetchLoadoutsQuery,
    } = useQuery({
        queryKey: QUERY_KEYS.loadouts(filters, pagination, sorting),
        queryFn: async () => {
            const response = await LoadoutAPI.getLoadouts(queryParams);
            if (!response.success) {
                throw new Error(response.error?.message || 'Failed to fetch loadouts');
            }
            return response;
        },
        staleTime: 2 * 60 * 1000, // 2 minutes
        refetchInterval: autoRefresh ? refreshInterval : false,
        retry: 3,
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    });

    // Status breakdown query
    const {
        data: statusResponse,
        isLoading: statusLoading,
        error: statusError,
        refetch: refetchStatusQuery,
    } = useQuery({
        queryKey: QUERY_KEYS.statusBreakdown(filters.dateRange),
        queryFn: async () => {
            const response = await AnalyticsAPI.getLoadoutStatusBreakdown({
                dateRange: filters.dateRange,
                customerId: filters.customerId,
                salespersonId: filters.salespersonId,
            });
            if (!response.success) {
                throw new Error(response.error?.message || 'Failed to fetch status breakdown');
            }
            return response;
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
        refetchInterval: autoRefresh ? refreshInterval : false,
        retry: 3,
    });

    // Update loadout status mutation
    const updateStatusMutation = useMutation({
        mutationFn: async ({ id, status }: { id: string; status: LoadoutStatus }) => {
            const response = await LoadoutAPI.updateLoadoutStatus(id, status);
            if (!response.success) {
                throw new Error(response.error?.message || 'Failed to update loadout status');
            }
            return response.data;
        },
    });

    // Delete loadout mutation
    const deleteLoadoutMutation = useMutation({
        mutationFn: async (id: string) => {
            const response = await LoadoutAPI.deleteLoadout(id);
            if (!response.success) {
                throw new Error(response.error?.message || 'Failed to delete loadout');
            }
            return id;
        },
    });

    // Refetch functions
    const refetchLoadouts = useCallback(async () => {
        await refetchLoadoutsQuery();
    }, [refetchLoadoutsQuery]);

    const refetchStatus = useCallback(async () => {
        await refetchStatusQuery();
    }, [refetchStatusQuery]);

    const refetchAll = useCallback(async () => {
        await Promise.all([refetchLoadouts(), refetchStatus()]);
    }, [refetchLoadouts, refetchStatus]);

    // Mutation wrappers
    const updateLoadoutStatus = useCallback(async (id: string, status: LoadoutStatus) => {
        try {
            const updatedLoadout = await updateStatusMutation.mutateAsync({ id, status });

            // Update the loadouts cache
            queryClient.setQueryData(
                QUERY_KEYS.loadouts(filters, pagination, sorting),
                (oldData: any) => {
                    if (!oldData?.data) return oldData;
                    return {
                        ...oldData,
                        data: oldData.data.map((loadout: Loadout) =>
                            loadout.id === updatedLoadout?.id ? updatedLoadout : loadout
                        ),
                    };
                }
            );

            // Invalidate status breakdown to refresh counts
            queryClient.invalidateQueries({
                queryKey: QUERY_KEYS.statusBreakdown(filters.dateRange),
            });
        } catch (error) {
            console.error('Failed to update loadout status:', error);
            throw error;
        }
    }, [updateStatusMutation, queryClient, filters, pagination, sorting]);

    const deleteLoadout = useCallback(async (id: string) => {
        try {
            await deleteLoadoutMutation.mutateAsync(id);

            // Remove from loadouts cache
            queryClient.setQueryData(
                QUERY_KEYS.loadouts(filters, pagination, sorting),
                (oldData: any) => {
                    if (!oldData?.data) return oldData;
                    return {
                        ...oldData,
                        data: oldData.data.filter((loadout: Loadout) => loadout.id !== id),
                    };
                }
            );

            // Invalidate status breakdown
            queryClient.invalidateQueries({
                queryKey: QUERY_KEYS.statusBreakdown(filters.dateRange),
            });
        } catch (error) {
            console.error('Failed to delete loadout:', error);
            throw error;
        }
    }, [deleteLoadoutMutation, queryClient, filters, pagination, sorting]);

    // Computed values
    const loadouts = loadoutsResponse?.data;
    const statusBreakdown = statusResponse?.data;
    const totalCount = loadoutsResponse?.meta?.total || 0;
    const hasNextPage = (pagination.page * pagination.limit) < totalCount;
    const hasPreviousPage = pagination.page > 1;

    const lastUpdated = useMemo(() => {
        return new Date();
    }, [loadoutsResponse, statusResponse]);

    const isStale = useMemo(() => {
        if (!lastUpdated) return false;
        return Date.now() - lastUpdated.getTime() > refreshInterval * 2;
    }, [lastUpdated, refreshInterval]);

    return {
        // Data
        loadouts,
        loadoutsLoading,
        loadoutsError,
        statusBreakdown,
        statusLoading,
        statusError,

        // Pagination
        totalCount,
        hasNextPage,
        hasPreviousPage,

        // Filters
        filters,
        setFilters,
        clearFilters,

        // Actions
        refetchLoadouts,
        refetchStatus,
        refetchAll,
        updateLoadoutStatus,
        deleteLoadout,

        // Real-time updates
        lastUpdated,
        isStale,
    };
}

// Hook for single loadout
export function useLoadout(id: string) {
    return useQuery({
        queryKey: QUERY_KEYS.loadout(id),
        queryFn: async () => {
            const response = await LoadoutAPI.getLoadout(id);
            if (!response.success) {
                throw new Error(response.error?.message || 'Failed to fetch loadout');
            }
            return response.data;
        },
        enabled: !!id,
        staleTime: 5 * 60 * 1000, // 5 minutes
        retry: 3,
    });
}

// Hook for loadout status counts (lightweight)
export function useLoadoutStatusCounts(dateRange?: TimeRange) {
    return useQuery({
        queryKey: ['loadout-status-counts', dateRange],
        queryFn: async () => {
            const response = await LoadoutAPI.getLoadoutsByStatus(dateRange);
            if (!response.success) {
                throw new Error(response.error?.message || 'Failed to fetch status counts');
            }
            return response.data;
        },
        staleTime: 1 * 60 * 1000, // 1 minute
        refetchInterval: 30000, // 30 seconds
        retry: 3,
    });
}