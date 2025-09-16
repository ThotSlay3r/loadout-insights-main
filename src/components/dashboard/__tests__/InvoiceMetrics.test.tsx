import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { InvoiceMetrics } from '../InvoiceMetrics';
import { InvoiceMetrics as InvoiceMetricsType } from '@/lib/types/analytics';
import { Invoice, InvoiceStatus } from '@/lib/types/invoice';

// Mock the hooks
vi.mock('@/hooks/use-invoice-data', () => ({
  useInvoiceData: vi.fn(),
}));

// Mock the financial calculations
vi.mock('@/lib/utils/financial-calculations', () => ({
  formatCurrency: vi.fn((amount: number) => `$${amount.toFixed(2)}`),
  formatPercentage: vi.fn((value: number) => `${value.toFixed(1)}%`),
  calculateCollectionRate: vi.fn(() => 75.0),
  calculateOverdueRate: vi.fn(() => 15.0),
  generateRevenueData: vi.fn(() => [
    { period: '2024-01-01', revenue: 10000, count: 5, averageValue: 2000 },
    { period: '2024-01-08', revenue: 12000, count: 6, averageValue: 2000 },
  ]),
}));

// Mock recharts
vi.mock('recharts', () => ({
  LineChart: ({ children }: any) => <div data-testid="line-chart">{children}</div>,
  Line: () => <div data-testid="line" />,
  XAxis: () => <div data-testid="x-axis" />,
  YAxis: () => <div data-testid="y-axis" />,
  CartesianGrid: () => <div data-testid="cartesian-grid" />,
  Tooltip: () => <div data-testid="tooltip" />,
  ResponsiveContainer: ({ children }: any) => <div data-testid="responsive-container">{children}</div>,
  BarChart: ({ children }: any) => <div data-testid="bar-chart">{children}</div>,
  Bar: () => <div data-testid="bar" />,
  PieChart: ({ children }: any) => <div data-testid="pie-chart">{children}</div>,
  Pie: () => <div data-testid="pie" />,
  Cell: () => <div data-testid="cell" />,
}));

const mockInvoiceMetrics: InvoiceMetricsType = {
  totalInvoices: 100,
  totalAmount: 250000,
  paidAmount: 187500,
  pendingAmount: 50000,
  overdueAmount: 12500,
  averagePaymentTime: 14.5,
  paymentTrends: [
    { period: '2024-01-01', amount: 50000, count: 10 },
    { period: '2024-01-08', amount: 60000, count: 12 },
    { period: '2024-01-15', amount: 77500, count: 15 },
  ],
};

const mockInvoices: Invoice[] = [
  {
    id: 'inv-1',
    invoiceNumber: 'INV-001',
    loadoutId: 'loadout-1',
    amount: 1000,
    taxAmount: 80,
    totalAmount: 1080,
    status: InvoiceStatus.PAID,
    createdAt: new Date('2024-01-01'),
    dueDate: new Date('2024-01-31'),
    paidAt: new Date('2024-01-15'),
    items: [],
  },
  {
    id: 'inv-2',
    invoiceNumber: 'INV-002',
    loadoutId: 'loadout-2',
    amount: 2000,
    taxAmount: 160,
    totalAmount: 2160,
    status: InvoiceStatus.SENT,
    createdAt: new Date('2024-01-05'),
    dueDate: new Date('2024-02-05'),
    items: [],
  },
];

describe('InvoiceMetrics', () => {
  const mockUseInvoiceData = vi.fn();

  beforeEach(async () => {
    vi.clearAllMocks();
    
    // Setup default mock implementation
    mockUseInvoiceData.mockReturnValue({
      metrics: mockInvoiceMetrics,
      invoices: mockInvoices,
      metricsLoading: false,
      invoicesLoading: false,
      metricsError: null,
      invoicesError: null,
      refreshMetrics: vi.fn(),
      refreshInvoices: vi.fn(),
    });

    const useInvoiceDataModule = await import('@/hooks/use-invoice-data');
    useInvoiceDataModule.useInvoiceData = mockUseInvoiceData;
  });

  it('should render invoice metrics with data', async () => {
    render(<InvoiceMetrics />);

    // Check header
    expect(screen.getByText('Invoice Metrics')).toBeInTheDocument();
    expect(screen.getByText('Financial analytics and payment tracking')).toBeInTheDocument();

    // Check KPI cards
    expect(screen.getByText('Total Revenue')).toBeInTheDocument();
    expect(screen.getByText('Paid Amount')).toBeInTheDocument();
    expect(screen.getByText('Pending Amount')).toBeInTheDocument();
    expect(screen.getByText('Overdue Amount')).toBeInTheDocument();

    // Check formatted values
    expect(screen.getByText('$250000.00')).toBeInTheDocument(); // Total amount
    expect(screen.getByText('$187500.00')).toBeInTheDocument(); // Paid amount
    expect(screen.getByText('$50000.00')).toBeInTheDocument(); // Pending amount
    expect(screen.getByText('$12500.00')).toBeInTheDocument(); // Overdue amount
  });

  it('should display loading states', () => {
    mockUseInvoiceData.mockReturnValue({
      metrics: null,
      invoices: null,
      metricsLoading: true,
      invoicesLoading: true,
      metricsError: null,
      invoicesError: null,
      refreshMetrics: vi.fn(),
      refreshInvoices: vi.fn(),
    });

    render(<InvoiceMetrics />);

    // Should show skeleton loaders
    const skeletons = screen.getAllByTestId(/skeleton/i);
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('should display error state', () => {
    const errorMessage = 'Failed to load invoice data';
    mockUseInvoiceData.mockReturnValue({
      metrics: null,
      invoices: null,
      metricsLoading: false,
      invoicesLoading: false,
      metricsError: errorMessage,
      invoicesError: null,
      refreshMetrics: vi.fn(),
      refreshInvoices: vi.fn(),
    });

    render(<InvoiceMetrics />);

    expect(screen.getByText(`Failed to load invoice metrics: ${errorMessage}`)).toBeInTheDocument();
    expect(screen.getByText('Retry')).toBeInTheDocument();
  });

  it('should handle refresh button click', () => {
    const mockRefreshMetrics = vi.fn();
    const mockRefreshInvoices = vi.fn();

    mockUseInvoiceData.mockReturnValue({
      metrics: mockInvoiceMetrics,
      invoices: mockInvoices,
      metricsLoading: false,
      invoicesLoading: false,
      metricsError: null,
      invoicesError: null,
      refreshMetrics: mockRefreshMetrics,
      refreshInvoices: mockRefreshInvoices,
    });

    render(<InvoiceMetrics />);

    const refreshButton = screen.getByText('Refresh');
    fireEvent.click(refreshButton);

    expect(mockRefreshMetrics).toHaveBeenCalledTimes(1);
    expect(mockRefreshInvoices).toHaveBeenCalledTimes(1);
  });

  it('should handle time range selection', async () => {
    render(<InvoiceMetrics showTimeFilter={true} />);

    // Find and click the time range selector
    const timeRangeSelect = screen.getByRole('combobox');
    fireEvent.click(timeRangeSelect);

    // Wait for options to appear and select one
    await waitFor(() => {
      const option = screen.getByText('7 Days');
      fireEvent.click(option);
    });

    // Should trigger a new data fetch with updated time range
    expect(mockUseInvoiceData).toHaveBeenCalled();
  });

  it('should not show time filter when disabled', () => {
    render(<InvoiceMetrics showTimeFilter={false} />);

    // Should not find the time range selector
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  it('should render charts with data', () => {
    render(<InvoiceMetrics />);

    // Check for chart containers
    expect(screen.getByText('Revenue Trends')).toBeInTheDocument();
    expect(screen.getByText('Invoice Status Distribution')).toBeInTheDocument();
    expect(screen.getByText('Payment Trends')).toBeInTheDocument();

    // Check for chart components
    expect(screen.getAllByTestId('responsive-container')).toHaveLength(3);
    expect(screen.getByTestId('line-chart')).toBeInTheDocument();
    expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
    expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
  });

  it('should show empty states when no data', () => {
    mockUseInvoiceData.mockReturnValue({
      metrics: {
        ...mockInvoiceMetrics,
        paymentTrends: [],
      },
      invoices: [],
      metricsLoading: false,
      invoicesLoading: false,
      metricsError: null,
      invoicesError: null,
      refreshMetrics: vi.fn(),
      refreshInvoices: vi.fn(),
    });

    render(<InvoiceMetrics />);

    expect(screen.getByText('No revenue data available')).toBeInTheDocument();
    expect(screen.getByText('No status data available')).toBeInTheDocument();
    expect(screen.getByText('No payment trend data available')).toBeInTheDocument();
  });

  it('should display payment performance metrics', () => {
    render(<InvoiceMetrics />);

    expect(screen.getByText('Payment Performance')).toBeInTheDocument();
    expect(screen.getByText('Avg Payment Time')).toBeInTheDocument();
    expect(screen.getByText('Collection Rate')).toBeInTheDocument();
    expect(screen.getByText('Overdue Rate')).toBeInTheDocument();

    // Check calculated values
    expect(screen.getByText('14.5 days')).toBeInTheDocument(); // Average payment time
    expect(screen.getByText('75.0%')).toBeInTheDocument(); // Collection rate
    expect(screen.getByText('15.0%')).toBeInTheDocument(); // Overdue rate
  });

  it('should handle custom className', () => {
    const { container } = render(<InvoiceMetrics className="custom-class" />);
    
    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('should use default time range when not provided', () => {
    render(<InvoiceMetrics />);

    // Should call useInvoiceData with a calculated time range
    expect(mockUseInvoiceData).toHaveBeenCalledWith(
      expect.objectContaining({
        timeRange: expect.objectContaining({
          start: expect.any(Date),
          end: expect.any(Date),
        }),
        autoFetch: true,
      })
    );
  });

  it('should use provided default time range', () => {
    const customTimeRange = {
      start: new Date('2024-01-01'),
      end: new Date('2024-01-31'),
    };

    render(<InvoiceMetrics defaultTimeRange={customTimeRange} />);

    expect(mockUseInvoiceData).toHaveBeenCalledWith(
      expect.objectContaining({
        timeRange: customTimeRange,
        autoFetch: true,
      })
    );
  });

  it('should handle retry button in error state', () => {
    const mockRefreshMetrics = vi.fn();
    const mockRefreshInvoices = vi.fn();

    mockUseInvoiceData.mockReturnValue({
      metrics: null,
      invoices: null,
      metricsLoading: false,
      invoicesLoading: false,
      metricsError: 'Network error',
      invoicesError: null,
      refreshMetrics: mockRefreshMetrics,
      refreshInvoices: mockRefreshInvoices,
    });

    render(<InvoiceMetrics />);

    const retryButton = screen.getByText('Retry');
    fireEvent.click(retryButton);

    expect(mockRefreshMetrics).toHaveBeenCalledTimes(1);
    expect(mockRefreshInvoices).toHaveBeenCalledTimes(1);
  });

  it('should disable refresh button when loading', () => {
    mockUseInvoiceData.mockReturnValue({
      metrics: mockInvoiceMetrics,
      invoices: mockInvoices,
      metricsLoading: true,
      invoicesLoading: false,
      metricsError: null,
      invoicesError: null,
      refreshMetrics: vi.fn(),
      refreshInvoices: vi.fn(),
    });

    render(<InvoiceMetrics />);

    const refreshButton = screen.getByText('Refresh');
    expect(refreshButton).toBeDisabled();
  });
});