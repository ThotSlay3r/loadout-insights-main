import { useQuery } from '@tanstack/react-query';
import { MockAPI } from '../lib/api/mockApi';

/**
 * Custom hooks for fetching dashboard data using React Query
 */

export const useDashboardMetrics = () => {
  return useQuery({
    queryKey: ['dashboard-metrics'],
    queryFn: async () => {
      const response = await MockAPI.getDashboardMetrics();
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch dashboard metrics');
      }
      return response;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 30 * 1000, // Refetch every 30 seconds
  });
};

export const useLoadouts = () => {
  return useQuery({
    queryKey: ['loadouts'],
    queryFn: async () => {
      const response = await MockAPI.getLoadouts();
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch loadouts');
      }
      return response;
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

export const useRecentLoadouts = () => {
  return useQuery({
    queryKey: ['recent-loadouts'],
    queryFn: async () => {
      const response = await MockAPI.getRecentLoadouts();
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch recent loadouts');
      }
      return response;
    },
    staleTime: 1 * 60 * 1000, // 1 minute
  });
};

export const useInvoices = () => {
  return useQuery({
    queryKey: ['invoices'],
    queryFn: async () => {
      const response = await MockAPI.getInvoices();
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch invoices');
      }
      return response;
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

export const usePendingInvoices = () => {
  return useQuery({
    queryKey: ['pending-invoices'],
    queryFn: async () => {
      const response = await MockAPI.getPendingInvoices();
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch pending invoices');
      }
      return response;
    },
    staleTime: 1 * 60 * 1000, // 1 minute
  });
};

export const useCustomers = () => {
  return useQuery({
    queryKey: ['customers'],
    queryFn: async () => {
      const response = await MockAPI.getCustomers();
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch customers');
      }
      return response;
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

export const useSalespersons = () => {
  return useQuery({
    queryKey: ['salespersons'],
    queryFn: async () => {
      const response = await MockAPI.getSalespersons();
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch salespersons');
      }
      return response;
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

/**
 * Combined hook that provides all dashboard data in a format suitable for KPI calculations
 */
export const useDashboardData = () => {
  const loadoutsQuery = useLoadouts();
  const invoicesQuery = useInvoices();

  return useQuery({
    queryKey: ['dashboard-data'],
    queryFn: async () => {
      // Fetch all data
      const [loadoutsResponse, invoicesResponse] = await Promise.all([
        MockAPI.getLoadouts(),
        MockAPI.getInvoices()
      ]);

      if (!loadoutsResponse.success || !invoicesResponse.success) {
        throw new Error('Failed to fetch dashboard data');
      }

      // Return data in the format expected by KPI calculation engine
      return {
        loadouts: loadoutsResponse.data || [],
        invoices: invoicesResponse.data || [],
        deliveries: loadoutsResponse.data?.map(loadout => ({
          id: loadout.id,
          loadoutId: loadout.id,
          status: loadout.status,
          deliveryDate: loadout.deliveredAt,
          onTimeDelivery: loadout.status === 'delivered'
        })) || [],
        skus: loadoutsResponse.data?.flatMap(loadout =>
          loadout.items?.map(item => ({
            id: `${loadout.id}-${item.sku}`,
            sku: item.sku,
            quantity: item.quantity,
            loadoutId: loadout.id,
            revenue: item.quantity * (item.unitPrice || 0)
          })) || []
        ) || []
      };
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    enabled: loadoutsQuery.isSuccess && invoicesQuery.isSuccess,
  });
};