import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi, describe, it, expect } from 'vitest';
import DataFetchingDemo from '../DataFetchingDemo';

// Mock the hooks
vi.mock('@/hooks/use-loadout-data', () => ({
  useLoadoutData: () => ({
    loadouts: [],
    loadoutsLoading: false,
    loadoutsError: null,
    statusBreakdown: [],
    statusLoading: false,
    statusError: null,
    totalCount: 0,
    hasNextPage: false,
    hasPreviousPage: false,
    filters: {},
    setFilters: vi.fn(),
    clearFilters: vi.fn(),
    refetchLoadouts: vi.fn(),
    refetchStatus: vi.fn(),
    refetchAll: vi.fn(),
    updateLoadoutStatus: vi.fn(),
    deleteLoadout: vi.fn(),
    lastUpdated: new Date(),
    isStale: false,
  }),
}));

vi.mock('@/hooks/use-analytics-data', () => ({
  useAnalyticsData: () => ({
    dashboardMetrics: null,
    dashboardLoading: false,
    dashboardError: null,
    topSKUs: [],
    skusLoading: false,
    skusError: null,
    deliveryMetrics: null,
    deliveryLoading: false,
    deliveryError: null,
    revenueData: [],
    revenueLoading: false,
    revenueError: null,
    filters: {},
    setFilters: vi.fn(),
    clearFilters: vi.fn(),
    refetchDashboard: vi.fn(),
    refetchSKUs: vi.fn(),
    refetchDelivery: vi.fn(),
    refetchRevenue: vi.fn(),
    refetchAll: vi.fn(),
    lastUpdated: new Date(),
    isStale: false,
  }),
}));

vi.mock('@/hooks/use-invoice-data', () => ({
  useInvoiceData: () => ({
    metrics: null,
    metricsLoading: false,
    metricsError: null,
    invoices: [],
    invoicesLoading: false,
    invoicesError: null,
    filters: {},
    setFilters: vi.fn(),
    clearFilters: vi.fn(),
    refreshMetrics: vi.fn(),
    refreshInvoices: vi.fn(),
    refresh: vi.fn(),
    lastUpdated: new Date(),
    isStale: false,
  }),
}));

vi.mock('@/hooks/use-delivery-data', () => ({
  useDeliveryData: () => ({
    data: null,
    loading: false,
    error: null,
    filters: {},
    setFilters: vi.fn(),
    clearFilters: vi.fn(),
    refetch: vi.fn(),
    lastUpdated: new Date(),
    isStale: false,
  }),
}));

vi.mock('@/hooks/use-dashboard-filters', () => ({
  useDashboardFilters: () => ({
    filters: { quickDateRange: 'month' },
    setFilters: vi.fn(),
    updateFilter: vi.fn(),
    clearFilters: vi.fn(),
    resetToDefault: vi.fn(),
    setQuickDateRange: vi.fn(),
    setCustomDateRange: vi.fn(),
    presets: [
      { id: 'today', name: 'Today', filters: {} },
      { id: 'week', name: 'This Week', filters: {} },
    ],
    activePreset: null,
    applyPreset: vi.fn(),
    saveAsPreset: vi.fn(),
    deletePreset: vi.fn(),
    hasActiveFilters: false,
    filterCount: 1,
    isValidDateRange: true,
    filterErrors: {},
  }),
}));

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

describe('DataFetchingDemo', () => {
  it('should render without crashing', () => {
    render(<DataFetchingDemo />, { wrapper: createWrapper() });
    
    expect(screen.getByText('Data Fetching & State Management Demo')).toBeInTheDocument();
    expect(screen.getByText('Dashboard Filters')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /loadouts/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /analytics/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /invoices/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /delivery/i })).toBeInTheDocument();
  });

  it('should display filter controls', () => {
    render(<DataFetchingDemo />, { wrapper: createWrapper() });
    
    expect(screen.getByText('Quick Date Range')).toBeInTheDocument();
    expect(screen.getByText('Customer ID')).toBeInTheDocument();
    expect(screen.getByText('Search')).toBeInTheDocument();
    expect(screen.getByText('Filter Presets:')).toBeInTheDocument();
  });

  it('should display data fetching settings', () => {
    render(<DataFetchingDemo />, { wrapper: createWrapper() });
    
    expect(screen.getByText('Data Fetching Settings')).toBeInTheDocument();
    expect(screen.getByText('Refresh Interval (ms)')).toBeInTheDocument();
    expect(screen.getAllByText('Auto Refresh')).toHaveLength(2); // One in header, one in settings
  });
});