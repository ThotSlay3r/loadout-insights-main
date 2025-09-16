import { describe, it, expect } from 'vitest';
import { 
  type LoadoutStatusData, 
  type SKUPerformance, 
  type DashboardMetrics,
  type InvoiceMetrics,
  type DeliveryMetrics
} from '../analytics';
import { LoadoutStatus } from '../loadout';

describe('Analytics Types', () => {
  describe('LoadoutStatusData interface', () => {
    it('should accept valid status data', () => {
      const statusData: LoadoutStatusData = {
        status: LoadoutStatus.DELIVERED,
        count: 150,
        percentage: 75.0,
        trend: 5.2
      };

      expect(statusData.status).toBe(LoadoutStatus.DELIVERED);
      expect(statusData.count).toBe(150);
      expect(statusData.percentage).toBe(75.0);
      expect(statusData.trend).toBe(5.2);
    });

    it('should handle negative trends', () => {
      const statusData: LoadoutStatusData = {
        status: LoadoutStatus.CANCELLED,
        count: 5,
        percentage: 2.5,
        trend: -1.3
      };

      expect(statusData.trend).toBeLessThan(0);
    });
  });

  describe('SKUPerformance interface', () => {
    it('should accept valid SKU performance data', () => {
      const skuPerformance: SKUPerformance = {
        sku: 'SKU-001',
        name: 'Premium Widget',
        deliveredQuantity: 500,
        deliveryFrequency: 25,
        revenue: 12500.00,
        trend: 8.5,
        category: 'Electronics'
      };

      expect(skuPerformance.sku).toBe('SKU-001');
      expect(skuPerformance.deliveredQuantity).toBe(500);
      expect(skuPerformance.revenue).toBe(12500.00);
    });
  });

  describe('DashboardMetrics interface', () => {
    it('should accept complete dashboard metrics', () => {
      const metrics: DashboardMetrics = {
        totalLoadouts: 200,
        deliveredLoadouts: 150,
        inProgressLoadouts: 45,
        totalRevenue: 50000.00,
        averageDeliveryTime: 2.5,
        onTimeDeliveryRate: 92.5,
        topSKUs: [],
        statusBreakdown: [],
        revenueByPeriod: [],
        deliveryPerformance: []
      };

      expect(metrics.totalLoadouts).toBe(200);
      expect(metrics.deliveredLoadouts).toBe(150);
      expect(metrics.onTimeDeliveryRate).toBe(92.5);
    });

    it('should validate delivery rate calculations', () => {
      const metrics: DashboardMetrics = {
        totalLoadouts: 100,
        deliveredLoadouts: 85,
        inProgressLoadouts: 15,
        totalRevenue: 25000.00,
        averageDeliveryTime: 1.8,
        onTimeDeliveryRate: 88.2,
        topSKUs: [],
        statusBreakdown: [],
        revenueByPeriod: [],
        deliveryPerformance: []
      };

      // Validate that delivered + in progress doesn't exceed total
      expect(metrics.deliveredLoadouts + metrics.inProgressLoadouts).toBeLessThanOrEqual(metrics.totalLoadouts);
      
      // Validate on-time rate is a percentage
      expect(metrics.onTimeDeliveryRate).toBeGreaterThanOrEqual(0);
      expect(metrics.onTimeDeliveryRate).toBeLessThanOrEqual(100);
    });
  });

  describe('InvoiceMetrics interface', () => {
    it('should accept valid invoice metrics', () => {
      const invoiceMetrics: InvoiceMetrics = {
        totalInvoices: 180,
        totalAmount: 45000.00,
        paidAmount: 38000.00,
        pendingAmount: 5000.00,
        overdueAmount: 2000.00,
        averagePaymentTime: 14.5,
        paymentTrends: []
      };

      expect(invoiceMetrics.totalInvoices).toBe(180);
      expect(invoiceMetrics.totalAmount).toBe(45000.00);
      
      // Validate that paid + pending + overdue equals total
      const calculatedTotal = invoiceMetrics.paidAmount + invoiceMetrics.pendingAmount + invoiceMetrics.overdueAmount;
      expect(calculatedTotal).toBe(invoiceMetrics.totalAmount);
    });
  });

  describe('DeliveryMetrics interface', () => {
    it('should accept valid delivery metrics', () => {
      const deliveryMetrics: DeliveryMetrics = {
        totalDeliveries: 150,
        onTimeDeliveries: 135,
        lateDeliveries: 15,
        onTimeRate: 90.0,
        averageDeliveryTime: 2.3,
        deliveryTrends: []
      };

      expect(deliveryMetrics.totalDeliveries).toBe(150);
      expect(deliveryMetrics.onTimeDeliveries + deliveryMetrics.lateDeliveries).toBe(deliveryMetrics.totalDeliveries);
      expect(deliveryMetrics.onTimeRate).toBe(90.0);
    });

    it('should validate on-time rate calculation', () => {
      const deliveryMetrics: DeliveryMetrics = {
        totalDeliveries: 100,
        onTimeDeliveries: 88,
        lateDeliveries: 12,
        onTimeRate: 88.0,
        averageDeliveryTime: 1.9,
        deliveryTrends: []
      };

      const calculatedRate = (deliveryMetrics.onTimeDeliveries / deliveryMetrics.totalDeliveries) * 100;
      expect(deliveryMetrics.onTimeRate).toBe(calculatedRate);
    });
  });
});