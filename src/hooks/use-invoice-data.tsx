import { useState, useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { InvoiceAPI } from '@/lib/api/invoices';
import { InvoiceMetrics, TimeRange } from '@/lib/types/analytics';
import { Invoice, InvoiceStatus } from '@/lib/types/invoice';
import {
  calculateCollectionRate,
  calculateAverageInvoiceValue,
  calculateOverdueRate
} from '@/lib/utils/financial-calculations';


export interface InvoiceFilters {
  status?: InvoiceStatus[];
  customerId?: string;
  dateRange?: TimeRange;
  search?: string;
  minAmount?: number;
  maxAmount?: number;
}

export interface UseInvoiceDataOptions {
  filters?: InvoiceFilters;
  autoRefresh?: boolean;
  refreshInterval?: number;
  enableRealTimeUpdates?: boolean;
}

export interface UseInvoiceDataReturn {
  // Metrics data
  metrics: InvoiceMetrics | undefined;
  metricsLoading: boolean;
  metricsError: Error | null;

  // Invoices data
  invoices: Invoice[] | undefined;
  invoicesLoading: boolean;
  invoicesError: Error | null;

  // Filter state
  filters: InvoiceFilters;
  setFilters: (filters: InvoiceFilters) => void;
  clearFilters: () => void;

  // Actions
  refreshMetrics: () => Promise<void>;
  refreshInvoices: () => Promise<void>;
  refresh: () => Promise<void>;

  // Real-time updates
  lastUpdated: Date | undefined;
  isStale: boolean;
}

const QUERY_KEYS = {
  invoiceMetrics: (filters?: InvoiceFilters) =>
    ['invoices', 'metrics', filters],
  invoices: (filters?: InvoiceFilters) =>
    ['invoices', 'list', filters],
  invoice: (id: string) => ['invoice', id],
} as const;

export function useInvoiceDataBROKEN(options: UseInvoiceDataOptions = {}): UseInvoiceDataReturn {
  const {
    filters: initialFilters = {},
    autoRefresh = true,
    refreshInterval = 60000, // 1 minute
  } = options;

  // Filter state management
  const [filters, setFiltersState] = useState<InvoiceFilters>(initialFilters);

  const setFilters = useCallback((newFilters: InvoiceFilters) => {
    setFiltersState(newFilters);
  }, []);

  const clearFilters = useCallback(() => {
    setFiltersState({});
  }, []);

  // Invoice metrics query
  const {
    data: metricsResponse,
    isLoading: metricsLoading,
    error: metricsError,
    refetch: refetchMetricsQuery,
    dataUpdatedAt: metricsUpdatedAt,
  } = useQuery({
    queryKey: QUERY_KEYS.invoiceMetrics(filters),
    queryFn: async () => {
      const response = await InvoiceAPI.getInvoiceMetrics(filters.dateRange);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch invoice metrics');
      }
      return response;
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchInterval: autoRefresh ? refreshInterval : false,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  // Invoices list query
  const {
    data: invoicesResponse,
    isLoading: invoicesLoading,
    error: invoicesError,
    refetch: refetchInvoicesQuery,
  } = useQuery({
    queryKey: QUERY_KEYS.invoices(filters),
    queryFn: async () => {
      const response = await InvoiceAPI.getInvoices({
        dateRange: filters.dateRange,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      });
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to fetch invoices');
      }
      return response;
    },
    staleTime: 1 * 60 * 1000, // 1 minute
    refetchInterval: autoRefresh ? refreshInterval : false,
    retry: 3,
  });

  // Refetch functions
  const refreshMetrics = useCallback(async () => {
    await refetchMetricsQuery();
  }, [refetchMetricsQuery]);

  const refreshInvoices = useCallback(async () => {
    await refetchInvoicesQuery();
  }, [refetchInvoicesQuery]);

  const refresh = useCallback(async () => {
    await Promise.all([refreshMetrics(), refreshInvoices()]);
  }, [refreshMetrics, refreshInvoices]);

  // Computed values
  const metrics = metricsResponse?.data;
  const invoices = invoicesResponse?.data;

  const lastUpdated = useMemo(() => {
    return metricsUpdatedAt ? new Date(metricsUpdatedAt) : undefined;
  }, [metricsUpdatedAt]);

  const isStale = useMemo(() => {
    if (!lastUpdated) return false;
    return Date.now() - lastUpdated.getTime() > refreshInterval * 2;
  }, [lastUpdated, refreshInterval]);

  return {
    // Data
    metrics,
    metricsLoading,
    metricsError,
    invoices,
    invoicesLoading,
    invoicesError,

    // Filters
    filters,
    setFilters,
    clearFilters,

    // Actions
    refreshMetrics,
    refreshInvoices,
    refresh,

    // Real-time updates
    lastUpdated,
    isStale,
  };
}

// Hook for invoice status statistics
export interface InvoiceStatusStats {
  total: number;
  paid: number;
  sent: number;
  overdue: number;
  draft: number;
  cancelled: number;
}

export function useInvoiceStatusStats(invoices: Invoice[] | null): InvoiceStatusStats {
  return useMemo(() => {
    if (!invoices || invoices.length === 0) {
      return {
        total: 0,
        paid: 0,
        sent: 0,
        overdue: 0,
        draft: 0,
        cancelled: 0,
      };
    }

    const stats = {
      total: invoices.length,
      paid: 0,
      sent: 0,
      overdue: 0,
      draft: 0,
      cancelled: 0,
    };

    invoices.forEach(invoice => {
      switch (invoice.status) {
        case InvoiceStatus.PAID:
          stats.paid++;
          break;
        case InvoiceStatus.SENT:
          stats.sent++;
          break;
        case InvoiceStatus.OVERDUE:
          stats.overdue++;
          break;
        case InvoiceStatus.DRAFT:
          stats.draft++;
          break;
        case InvoiceStatus.CANCELLED:
          stats.cancelled++;
          break;
      }
    });

    return stats;
  }, [invoices]);
}

// Hook for financial calculations
export interface FinancialCalculations {
  totalRevenue: number;
  averageInvoiceValue: number;
  collectionRate: number;
  overdueRate: number;
}

export function useFinancialCalculations(invoices: Invoice[] | null): FinancialCalculations {
  return useMemo(() => {
    if (!invoices || invoices.length === 0) {
      return {
        totalRevenue: 0,
        averageInvoiceValue: 0,
        collectionRate: 0,
        overdueRate: 0,
      };
    }

    return {
      totalRevenue: invoices.reduce((sum, invoice) => sum + invoice.totalAmount, 0),
      averageInvoiceValue: calculateAverageInvoiceValue(invoices),
      collectionRate: calculateCollectionRate(invoices),
      overdueRate: calculateOverdueRate(invoices),
    };
  }, [invoices]);
}