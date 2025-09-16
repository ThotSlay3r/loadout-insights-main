import { describe, it, expect } from 'vitest';
import {
  formatCurrency,
  formatPercentage,
  calculateInvoiceMetrics,
  generatePaymentTrends,
  getWeekStart,
  calculateCollectionRate,
  calculateAverageInvoiceValue,
  calculateOverdueRate,
  filterInvoicesByTimeRange,
  calculateRevenueGrowth,
  generateRevenueData,
} from '../financial-calculations';
import { Invoice, InvoiceStatus } from '../../types/invoice';
import { TimeRange } from '../../types/analytics';

// Mock invoice data for testing
const mockInvoices: Invoice[] = [
  {
    id: 'inv-1',
    invoiceNumber: 'INV-001',
    loadoutId: 'loadout-1',
    amount: 1000,
    taxAmount: 80,
    totalAmount: 1080,
    status: InvoiceStatus.PAID,
    createdAt: new Date('2025-01-01'),
    dueDate: new Date('2025-01-31'),
    paidAt: new Date('2025-01-15'),
    paymentMethod: 'credit_card',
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
    createdAt: new Date('2025-01-05'),
    dueDate: new Date('2025-12-05'), // Future date to ensure it's not overdue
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
    createdAt: new Date('2025-01-10'),
    dueDate: new Date('2025-01-20'),
    items: [],
  },
  {
    id: 'inv-4',
    invoiceNumber: 'INV-004',
    loadoutId: 'loadout-4',
    amount: 800,
    taxAmount: 64,
    totalAmount: 864,
    status: InvoiceStatus.PAID,
    createdAt: new Date('2025-01-15'),
    dueDate: new Date('2025-02-15'),
    paidAt: new Date('2025-01-25'),
    paymentMethod: 'bank_transfer',
    items: [],
  },
];

describe('Financial Calculations', () => {
  describe('formatCurrency', () => {
    it('should format currency with default USD locale', () => {
      expect(formatCurrency(1234.56)).toBe('$1,234.56');
      expect(formatCurrency(0)).toBe('$0.00');
      expect(formatCurrency(1000000)).toBe('$1,000,000.00');
    });

    it('should format currency with different currencies', () => {
      expect(formatCurrency(1234.56, 'EUR', 'en-US')).toBe('€1,234.56');
      expect(formatCurrency(1234.56, 'GBP', 'en-US')).toBe('£1,234.56');
    });

    it('should handle negative amounts', () => {
      expect(formatCurrency(-1234.56)).toBe('-$1,234.56');
    });
  });

  describe('formatPercentage', () => {
    it('should format percentage with default 1 decimal place', () => {
      expect(formatPercentage(12.345)).toBe('12.3%');
      expect(formatPercentage(0)).toBe('0.0%');
      expect(formatPercentage(100)).toBe('100.0%');
    });

    it('should format percentage with custom decimal places', () => {
      expect(formatPercentage(12.345, 2)).toBe('12.35%');
      expect(formatPercentage(12.345, 0)).toBe('12%');
    });
  });

  describe('calculateInvoiceMetrics', () => {
    it('should calculate correct invoice metrics', () => {
      const metrics = calculateInvoiceMetrics(mockInvoices);

      expect(metrics.totalInvoices).toBe(4);
      expect(metrics.totalAmount).toBe(5724); // Sum of all totalAmounts
      expect(metrics.paidAmount).toBe(1944); // Sum of paid invoices (inv-1: 1080 + inv-4: 864)
      expect(metrics.pendingAmount).toBe(2160); // Sum of sent invoices (inv-2: 2160)
      expect(metrics.overdueAmount).toBe(1620); // Sum of overdue invoices (inv-3: 1620)
    });

    it('should calculate average payment time correctly', () => {
      const metrics = calculateInvoiceMetrics(mockInvoices);
      
      // inv-1: 14 days (Jan 15 - Jan 1)
      // inv-4: 10 days (Jan 25 - Jan 15)
      // Average: (14 + 10) / 2 = 12 days
      expect(metrics.averagePaymentTime).toBe(12);
    });

    it('should handle empty invoice array', () => {
      const metrics = calculateInvoiceMetrics([]);

      expect(metrics.totalInvoices).toBe(0);
      expect(metrics.totalAmount).toBe(0);
      expect(metrics.paidAmount).toBe(0);
      expect(metrics.pendingAmount).toBe(0);
      expect(metrics.overdueAmount).toBe(0);
      expect(metrics.averagePaymentTime).toBe(0);
      expect(metrics.paymentTrends).toEqual([]);
    });

    it('should generate payment trends', () => {
      const metrics = calculateInvoiceMetrics(mockInvoices);
      
      expect(metrics.paymentTrends).toBeDefined();
      expect(Array.isArray(metrics.paymentTrends)).toBe(true);
      expect(metrics.paymentTrends.length).toBeGreaterThan(0);
    });
  });

  describe('generatePaymentTrends', () => {
    it('should generate weekly payment trends', () => {
      const paidInvoices = mockInvoices.filter(inv => inv.status === InvoiceStatus.PAID);
      const trends = generatePaymentTrends(paidInvoices);

      expect(trends).toBeDefined();
      expect(Array.isArray(trends)).toBe(true);
      expect(trends.length).toBeGreaterThan(0);
      
      // Each trend should have period, amount, and count
      trends.forEach(trend => {
        expect(trend).toHaveProperty('period');
        expect(trend).toHaveProperty('amount');
        expect(trend).toHaveProperty('count');
        expect(typeof trend.amount).toBe('number');
        expect(typeof trend.count).toBe('number');
      });
    });

    it('should handle empty paid invoices array', () => {
      const trends = generatePaymentTrends([]);
      expect(trends).toEqual([]);
    });
  });

  describe('getWeekStart', () => {
    it('should return Monday as week start', () => {
      // Test with a Wednesday (2024-01-03)
      const wednesday = new Date('2024-01-03');
      const weekStart = getWeekStart(wednesday);
      
      // Should return Monday (2024-01-01)
      expect(weekStart.getDay()).toBe(1); // Monday
      expect(weekStart.getDate()).toBe(1);
    });

    it('should handle Sunday correctly', () => {
      // Test with a Sunday (2024-01-07)
      const sunday = new Date('2024-01-07');
      const weekStart = getWeekStart(sunday);
      
      // Should return Monday (2024-01-01)
      expect(weekStart.getDay()).toBe(1); // Monday
      expect(weekStart.getDate()).toBe(1);
    });

    it('should return same date for Monday', () => {
      // Test with a Monday (2024-01-01)
      const monday = new Date('2024-01-01');
      const weekStart = getWeekStart(monday);
      
      expect(weekStart.getDay()).toBe(1); // Monday
      expect(weekStart.getDate()).toBe(1);
    });
  });

  describe('calculateCollectionRate', () => {
    it('should calculate correct collection rate', () => {
      const rate = calculateCollectionRate(mockInvoices);
      
      // 2 paid out of 4 total = 50%
      expect(rate).toBe(50);
    });

    it('should return 0 for empty array', () => {
      const rate = calculateCollectionRate([]);
      expect(rate).toBe(0);
    });

    it('should return 100 for all paid invoices', () => {
      const allPaidInvoices = mockInvoices.map(inv => ({
        ...inv,
        status: InvoiceStatus.PAID,
      }));
      
      const rate = calculateCollectionRate(allPaidInvoices);
      expect(rate).toBe(100);
    });
  });

  describe('calculateAverageInvoiceValue', () => {
    it('should calculate correct average invoice value', () => {
      const average = calculateAverageInvoiceValue(mockInvoices);
      
      // Total: 5724, Count: 4, Average: 1431
      expect(average).toBe(1431);
    });

    it('should return 0 for empty array', () => {
      const average = calculateAverageInvoiceValue([]);
      expect(average).toBe(0);
    });
  });

  describe('calculateOverdueRate', () => {
    it('should calculate correct overdue rate', () => {
      const rate = calculateOverdueRate(mockInvoices);
      
      // 1 overdue out of 4 total = 25% (only inv-3 is OVERDUE status)
      expect(rate).toBe(25);
    });

    it('should return 0 for empty array', () => {
      const rate = calculateOverdueRate([]);
      expect(rate).toBe(0);
    });

    it('should include sent invoices past due date as overdue', () => {
      const invoicesWithPastDue = [
        ...mockInvoices,
        {
          id: 'inv-5',
          invoiceNumber: 'INV-005',
          loadoutId: 'loadout-5',
          amount: 1000,
          taxAmount: 80,
          totalAmount: 1080,
          status: InvoiceStatus.SENT,
          createdAt: new Date('2024-12-01'),
          dueDate: new Date('2024-12-31'), // Past due
          items: [],
        },
      ];
      
      const rate = calculateOverdueRate(invoicesWithPastDue);
      
      // 2 overdue out of 5 total = 40% (inv-3 is OVERDUE status, inv-5 is SENT but past due)
      expect(rate).toBe(40);
    });
  });

  describe('filterInvoicesByTimeRange', () => {
    it('should filter invoices within time range', () => {
      const timeRange: TimeRange = {
        start: new Date('2025-01-01'),
        end: new Date('2025-01-10'),
      };
      
      const filtered = filterInvoicesByTimeRange(mockInvoices, timeRange);
      
      // Should include inv-1 (Jan 1), inv-2 (Jan 5) and inv-3 (Jan 10)
      expect(filtered.length).toBe(3);
      expect(filtered.map(inv => inv.id)).toEqual(['inv-1', 'inv-2', 'inv-3']);
    });

    it('should return empty array when no invoices in range', () => {
      const timeRange: TimeRange = {
        start: new Date('2026-01-01'),
        end: new Date('2026-01-31'),
      };
      
      const filtered = filterInvoicesByTimeRange(mockInvoices, timeRange);
      expect(filtered).toEqual([]);
    });
  });

  describe('calculateRevenueGrowth', () => {
    it('should calculate positive growth rate', () => {
      const growth = calculateRevenueGrowth(1200, 1000);
      expect(growth).toBe(20); // 20% growth
    });

    it('should calculate negative growth rate', () => {
      const growth = calculateRevenueGrowth(800, 1000);
      expect(growth).toBe(-20); // -20% decline
    });

    it('should handle zero previous period', () => {
      const growth = calculateRevenueGrowth(1000, 0);
      expect(growth).toBe(100); // 100% when starting from zero
    });

    it('should handle zero current period', () => {
      const growth = calculateRevenueGrowth(0, 1000);
      expect(growth).toBe(-100); // -100% when dropping to zero
    });

    it('should handle both periods zero', () => {
      const growth = calculateRevenueGrowth(0, 0);
      expect(growth).toBe(0);
    });
  });

  describe('generateRevenueData', () => {
    it('should generate weekly revenue data', () => {
      const revenueData = generateRevenueData(mockInvoices, 'week');
      
      expect(Array.isArray(revenueData)).toBe(true);
      expect(revenueData.length).toBeGreaterThan(0);
      
      revenueData.forEach(data => {
        expect(data).toHaveProperty('period');
        expect(data).toHaveProperty('revenue');
        expect(data).toHaveProperty('count');
        expect(data).toHaveProperty('averageValue');
        expect(typeof data.revenue).toBe('number');
        expect(typeof data.count).toBe('number');
        expect(typeof data.averageValue).toBe('number');
      });
    });

    it('should generate daily revenue data', () => {
      const revenueData = generateRevenueData(mockInvoices, 'day');
      
      expect(Array.isArray(revenueData)).toBe(true);
      expect(revenueData.length).toBe(4); // 4 different days
    });

    it('should generate monthly revenue data', () => {
      const revenueData = generateRevenueData(mockInvoices, 'month');
      
      expect(Array.isArray(revenueData)).toBe(true);
      expect(revenueData.length).toBe(1); // All in January 2025
      expect(revenueData[0].period).toBe('2025-01');
    });

    it('should calculate correct average values', () => {
      const revenueData = generateRevenueData(mockInvoices, 'month');
      
      const monthData = revenueData[0];
      expect(monthData.averageValue).toBe(monthData.revenue / monthData.count);
    });

    it('should handle empty invoice array', () => {
      const revenueData = generateRevenueData([], 'week');
      expect(revenueData).toEqual([]);
    });

    it('should sort data by period', () => {
      const revenueData = generateRevenueData(mockInvoices, 'day');
      
      for (let i = 1; i < revenueData.length; i++) {
        expect(revenueData[i].period >= revenueData[i - 1].period).toBe(true);
      }
    });
  });
});