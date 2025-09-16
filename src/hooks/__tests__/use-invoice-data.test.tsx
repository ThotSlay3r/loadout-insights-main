import React from 'react';
import { renderHook, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useInvoiceData, useInvoiceStatusStats, useFinancialCalculations } from '../use-invoice-data';
import { InvoiceAPI } from '@/lib/api/invoices';
import { InvoiceMetrics, TimeRange } from '@/lib/types/analytics';
import { Invoice, InvoiceStatus } from '@/lib/types/invoice';

// Mock the API
vi.mock('@/lib/api/invoices', () => ({
  InvoiceAPI: {
    getInvoiceMetrics: vi.fn(),
    getInvoices: vi.fn(),
  },
}));

const mockInvoiceMetrics: InvoiceMetrics = {
  totalInvoices: 100,
  totalAmount: 250000,
  paidAmount: 187500,
  pendingAmount: 50000,
  overdueAmount: 12500,
  averagePaymentTime: 14.5,
  paymentTrends: [
    { period: '2024-01-01', amount: 50000, count: 10 },
    { period: '2024-01-08', amount: 60000, count: 12 },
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
  {
    id: 'inv-3',
    invoiceNumber: 'INV-003',
    loadoutId: 'loadout-3',
    amount: 1500,
    taxAmount: 120,
    totalAmount: 1620,
    status: InvoiceStatus.OVERDUE,
    createdAt: new Date('2024-01-10'),
    dueDate: new Date('2024-01-20'),
    items: [],
  },
];

describe('useInvoiceData', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Setup default mock implementations
    (InvoiceAPI.getInvoiceMetrics as any).mockResolvedValue({
      success: true,
      data: mockInvoiceMetrics
    });
    
    (InvoiceAPI.getInvoices as any).mockResolvedValue({
      success: true,
      data: mockInvoices
    });
  });

  describe('basic functionality', () => {
    it('should fetch data on mount when autoFetch is true', async () => {
      const { result } = renderHook(() => useInvoiceData({ autoFetch: true }));
      
      await waitFor(() => {
        expect(InvoiceAPI.getInvoiceMetrics).toHaveBeenCalled();
        expect(InvoiceAPI.getInvoices).toHaveBeenCalled();
      });
    });

    it('should not fetch data on mount when autoFetch is false', () => {
      renderHook(() => useInvoiceData({ autoFetch: false }));
      
      expect(InvoiceAPI.getInvoiceMetrics).not.toHaveBeenCalled();
      expect(InvoiceAPI.getInvoices).not.toHaveBeenCalled();
    });

    it('should return metrics data after successful fetch', async () => {
      const { result } = renderHook(() => useInvoiceData({ autoFetch: false }));
      
      await act(async () => {
        await result.current.refreshMetrics();
      });
      
      expect(result.current.metrics).toEqual(mockInvoiceMetrics);
      expect(result.current.metricsLoading).toBe(false);
      expect(result.current.metricsError).toBeNull();
    });

    it('should handle metrics fetch error', async () => {
      const errorMessage = 'Failed to fetch metrics';
      (InvoiceAPI.getInvoiceMetrics as any).mockRejectedValue(new Error(errorMessage));
      
      const { result } = renderHook(() => useInvoiceData({ autoFetch: false }));
      
      await act(async () => {
        await result.current.refreshMetrics();
      });
      
      expect(result.current.metrics).toBeNull();
      expect(result.current.metricsLoading).toBe(false);
      expect(result.current.metricsError).toBe(errorMessage);
    });

    it('should show loading state during fetch', async () => {
      let resolvePromise: (value: any) => void;
      const promise = new Promise((resolve) => {
        resolvePromise = resolve;
      });
      
      (InvoiceAPI.getInvoiceMetrics as any).mockReturnValue(promise);
      
      const { result } = renderHook(() => useInvoiceData({ autoFetch: false }));
      
      act(() => {
        result.current.refreshMetrics();
      });
      
      expect(result.current.metricsLoading).toBe(true);
      
      await act(async () => {
        resolvePromise({ success: true, data: mockInvoiceMetrics });
        await promise;
      });
      
      expect(result.current.metricsLoading).toBe(false);
    });

    it('should use provided time range in API calls', async () => {
      const timeRange: TimeRange = {
        start: new Date('2024-01-01'),
        end: new Date('2024-01-31'),
      };
      
      const { result } = renderHook(() => useInvoiceData({ 
        timeRange,
        autoFetch: false 
      }));
      
      await act(async () => {
        await result.current.refreshMetrics();
      });
      
      expect(InvoiceAPI.getInvoiceMetrics).toHaveBeenCalledWith(result.current.timeRange);
    });
  });

  describe('invoice data management', () => {
    it('should return invoices data after successful fetch', async () => {
      const { result } = renderHook(() => useInvoiceData({ autoFetch: false }));
      
      await act(async () => {
        await result.current.refreshInvoices();
      });
      
      expect(result.current.invoices).toEqual(mockInvoices);
      expect(result.current.invoicesLoading).toBe(false);
      expect(result.current.invoicesError).toBeNull();
    });

    it('should handle invoices fetch error', async () => {
      const errorMessage = 'Failed to fetch invoices';
      (InvoiceAPI.getInvoices as any).mockRejectedValue(new Error(errorMessage));
      
      const { result } = renderHook(() => useInvoiceData({ autoFetch: false }));
      
      await act(async () => {
        await result.current.refreshInvoices();
      });
      
      expect(result.current.invoices).toBeNull();
      expect(result.current.invoicesLoading).toBe(false);
      expect(result.current.invoicesError).toBe(errorMessage);
    });
  });

  describe('time range updates', () => {
    it('should refetch data when time range changes', async () => {
      const { result, rerender } = renderHook(
        ({ timeRange }) => useInvoiceData({ timeRange, autoFetch: true }),
        {
          initialProps: {
            timeRange: {
              start: new Date('2024-01-01'),
              end: new Date('2024-01-31'),
            }
          }
        }
      );

      // Wait for initial fetch
      await waitFor(() => {
        expect(InvoiceAPI.getInvoiceMetrics).toHaveBeenCalledTimes(1);
        expect(InvoiceAPI.getInvoices).toHaveBeenCalledTimes(1);
      });

      // Change time range
      rerender({
        timeRange: {
          start: new Date('2024-02-01'),
          end: new Date('2024-02-29'),
        }
      });

      // Should trigger additional fetches
      await waitFor(() => {
        expect(InvoiceAPI.getInvoiceMetrics).toHaveBeenCalledTimes(2);
        expect(InvoiceAPI.getInvoices).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe('refresh functionality', () => {
    it('should refresh both metrics and invoices', async () => {
      const { result } = renderHook(() => useInvoiceData({ autoFetch: false }));
      
      await act(async () => {
        await result.current.refresh();
      });
      
      expect(InvoiceAPI.getInvoiceMetrics).toHaveBeenCalled();
      expect(InvoiceAPI.getInvoices).toHaveBeenCalled();
    });

    it('should handle errors during refresh', async () => {
      (InvoiceAPI.getInvoiceMetrics as any).mockRejectedValue(new Error('Metrics error'));
      (InvoiceAPI.getInvoices as any).mockRejectedValue(new Error('Invoices error'));
      
      const { result } = renderHook(() => useInvoiceData({ autoFetch: false }));
      
      await act(async () => {
        await result.current.refresh();
      });
      
      expect(result.current.metricsError).toBe('Metrics error');
      expect(result.current.invoicesError).toBe('Invoices error');
    });
  });
});

describe('useInvoiceStatusStats', () => {
  it('should calculate status statistics correctly', () => {
    const { result } = renderHook(() => useInvoiceStatusStats(mockInvoices));
    
    const stats = result.current;
    
    expect(stats.total).toBe(3);
    expect(stats.paid).toBe(1);
    expect(stats.sent).toBe(1);
    expect(stats.overdue).toBe(1);
    expect(stats.draft).toBe(0);
    expect(stats.cancelled).toBe(0);
  });

  it('should handle empty invoice array', () => {
    const { result } = renderHook(() => useInvoiceStatusStats([]));
    
    const stats = result.current;
    
    expect(stats.total).toBe(0);
    expect(stats.paid).toBe(0);
    expect(stats.sent).toBe(0);
    expect(stats.overdue).toBe(0);
    expect(stats.draft).toBe(0);
    expect(stats.cancelled).toBe(0);
  });

  it('should handle null invoice array', () => {
    const { result } = renderHook(() => useInvoiceStatusStats(null));
    
    const stats = result.current;
    
    expect(stats.total).toBe(0);
    expect(stats.paid).toBe(0);
    expect(stats.sent).toBe(0);
    expect(stats.overdue).toBe(0);
    expect(stats.draft).toBe(0);
    expect(stats.cancelled).toBe(0);
  });

  it('should update when invoices change', () => {
    const { result, rerender } = renderHook(
      ({ invoices }) => useInvoiceStatusStats(invoices),
      { initialProps: { invoices: mockInvoices } }
    );
    
    expect(result.current.total).toBe(3);
    
    const newInvoices = [...mockInvoices, {
      ...mockInvoices[0],
      id: 'inv-4',
      status: InvoiceStatus.DRAFT,
    }];
    
    rerender({ invoices: newInvoices });
    
    expect(result.current.total).toBe(4);
    expect(result.current.draft).toBe(1);
  });
});

describe('useFinancialCalculations', () => {
  it('should calculate financial metrics correctly', () => {
    const { result } = renderHook(() => useFinancialCalculations(mockInvoices));
    
    const calculations = result.current;
    
    expect(calculations.totalRevenue).toBe(4860); // Sum of totalAmounts
    expect(calculations.averageInvoiceValue).toBe(1620); // 4860 / 3
    expect(calculations.collectionRate).toBeCloseTo(33.33, 2); // 1 paid out of 3 = 33.33%
    expect(calculations.overdueRate).toBeCloseTo(66.67, 2); // 2 overdue out of 3 = 66.67% (inv-2 is SENT but past due, inv-3 is OVERDUE)
  });

  it('should handle empty invoice array', () => {
    const { result } = renderHook(() => useFinancialCalculations([]));
    
    const calculations = result.current;
    
    expect(calculations.totalRevenue).toBe(0);
    expect(calculations.averageInvoiceValue).toBe(0);
    expect(calculations.collectionRate).toBe(0);
    expect(calculations.overdueRate).toBe(0);
  });

  it('should handle null invoice array', () => {
    const { result } = renderHook(() => useFinancialCalculations(null));
    
    const calculations = result.current;
    
    expect(calculations.totalRevenue).toBe(0);
    expect(calculations.averageInvoiceValue).toBe(0);
    expect(calculations.collectionRate).toBe(0);
    expect(calculations.overdueRate).toBe(0);
  });

  it('should update when invoices change', () => {
    const { result, rerender } = renderHook(
      ({ invoices }) => useFinancialCalculations(invoices),
      { initialProps: { invoices: mockInvoices } }
    );
    
    expect(result.current.totalRevenue).toBe(4860);
    
    const newInvoices = [...mockInvoices, {
      ...mockInvoices[0],
      id: 'inv-4',
      totalAmount: 1000,
    }];
    
    rerender({ invoices: newInvoices });
    
    expect(result.current.totalRevenue).toBe(5860);
    expect(result.current.averageInvoiceValue).toBe(1465); // 5860 / 4
  });

  it('should calculate collection rate with all paid invoices', () => {
    const allPaidInvoices = mockInvoices.map(inv => ({
      ...inv,
      status: InvoiceStatus.PAID,
    }));
    
    const { result } = renderHook(() => useFinancialCalculations(allPaidInvoices));
    
    expect(result.current.collectionRate).toBe(100);
  });

  it('should calculate overdue rate with all overdue invoices', () => {
    const allOverdueInvoices = mockInvoices.map(inv => ({
      ...inv,
      status: InvoiceStatus.OVERDUE,
    }));
    
    const { result } = renderHook(() => useFinancialCalculations(allOverdueInvoices));
    
    expect(result.current.overdueRate).toBe(100);
  });
});