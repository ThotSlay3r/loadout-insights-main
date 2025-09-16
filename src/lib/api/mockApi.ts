import { APIResponse } from '../types';
import { InvoiceMetrics, PaymentTrend, TimeRange, DeliveryMetrics } from '../types/analytics';
import { InvoiceStatus } from '../types/invoice';
import { calculateDeliveryMetrics } from '../utils/delivery-calculations';
import { 
  mockLoadouts, 
  mockInvoices, 
  mockDashboardMetrics,
  mockCustomers,
  mockSalespersons 
} from '../data/mockData';

/**
 * Mock API service that simulates real API calls with dummy data
 * This is useful for development and testing without a backend
 */

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export class MockAPI {
  /**
   * Simulate API delay for realistic behavior
   */
  private static async simulateDelay(): Promise<void> {
    await delay(Math.random() * 500 + 200); // 200-700ms delay
  }

  /**
   * Create a successful API response
   */
  private static createSuccessResponse<T>(data: T): APIResponse<T> {
    return {
      data,
      success: true,
      meta: {
        total: Array.isArray(data) ? data.length : 1,
        page: 1,
        limit: 50
      }
    };
  }

  /**
   * Get dashboard metrics
   */
  static async getDashboardMetrics(): Promise<APIResponse<typeof mockDashboardMetrics>> {
    await this.simulateDelay();
    return this.createSuccessResponse(mockDashboardMetrics);
  }

  /**
   * Get all loadouts
   */
  static async getLoadouts(): Promise<APIResponse<typeof mockLoadouts>> {
    await this.simulateDelay();
    return this.createSuccessResponse(mockLoadouts);
  }

  /**
   * Get loadout by ID
   */
  static async getLoadout(id: string): Promise<APIResponse<typeof mockLoadouts[0] | null>> {
    await this.simulateDelay();
    const loadout = mockLoadouts.find(l => l.id === id) || null;
    return this.createSuccessResponse(loadout);
  }

  /**
   * Get all invoices
   */
  static async getInvoices(): Promise<APIResponse<typeof mockInvoices>> {
    await this.simulateDelay();
    return this.createSuccessResponse(mockInvoices);
  }

  /**
   * Get invoice by ID
   */
  static async getInvoice(id: string): Promise<APIResponse<typeof mockInvoices[0] | null>> {
    await this.simulateDelay();
    const invoice = mockInvoices.find(i => i.id === id) || null;
    return this.createSuccessResponse(invoice);
  }

  /**
   * Get customers
   */
  static async getCustomers(): Promise<APIResponse<typeof mockCustomers>> {
    await this.simulateDelay();
    return this.createSuccessResponse(mockCustomers);
  }

  /**
   * Get salespersons
   */
  static async getSalespersons(): Promise<APIResponse<typeof mockSalespersons>> {
    await this.simulateDelay();
    return this.createSuccessResponse(mockSalespersons);
  }

  /**
   * Get recent loadouts (last 10)
   */
  static async getRecentLoadouts(): Promise<APIResponse<typeof mockLoadouts>> {
    await this.simulateDelay();
    const recent = mockLoadouts
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10);
    return this.createSuccessResponse(recent);
  }

  /**
   * Get pending invoices
   */
  static async getPendingInvoices(): Promise<APIResponse<typeof mockInvoices>> {
    await this.simulateDelay();
    const pending = mockInvoices.filter(i => 
      i.status === 'sent' || i.status === 'overdue'
    );
    return this.createSuccessResponse(pending);
  }

  /**
   * Get invoice metrics for analytics
   */
  static async getInvoiceMetrics(timeRange?: TimeRange): Promise<APIResponse<InvoiceMetrics>> {
    await this.simulateDelay();
    
    // Filter invoices by time range if provided
    let filteredInvoices = mockInvoices;
    if (timeRange) {
      filteredInvoices = mockInvoices.filter(invoice => {
        const invoiceDate = new Date(invoice.createdAt);
        return invoiceDate >= timeRange.start && invoiceDate <= timeRange.end;
      });
    }

    // Calculate metrics from filtered invoices
    const totalInvoices = filteredInvoices.length;
    const totalAmount = filteredInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
    const paidAmount = filteredInvoices
      .filter(inv => inv.status === InvoiceStatus.PAID)
      .reduce((sum, inv) => sum + inv.totalAmount, 0);
    const pendingAmount = filteredInvoices
      .filter(inv => inv.status === InvoiceStatus.SENT)
      .reduce((sum, inv) => sum + inv.totalAmount, 0);
    const overdueAmount = filteredInvoices
      .filter(inv => inv.status === InvoiceStatus.OVERDUE)
      .reduce((sum, inv) => sum + inv.totalAmount, 0);

    // Calculate average payment time
    const paidInvoices = filteredInvoices.filter(inv => inv.status === InvoiceStatus.PAID && inv.paidAt);
    const averagePaymentTime = paidInvoices.length > 0 
      ? paidInvoices.reduce((sum, inv) => {
          const daysDiff = Math.floor((new Date(inv.paidAt!).getTime() - new Date(inv.createdAt).getTime()) / (1000 * 60 * 60 * 24));
          return sum + daysDiff;
        }, 0) / paidInvoices.length
      : 0;

    // Generate payment trends (mock data for demonstration)
    const paymentTrends: PaymentTrend[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - (i * 7)); // Weekly intervals
      
      // Generate realistic trend data
      const baseAmount = totalAmount / 7;
      const variance = (Math.random() - 0.5) * 0.3; // ±15% variance
      const amount = baseAmount * (1 + variance);
      const count = Math.floor(totalInvoices / 7 * (1 + variance));
      
      paymentTrends.push({
        period: date.toISOString().split('T')[0],
        amount: Math.max(0, amount),
        count: Math.max(0, count)
      });
    }

    const metrics: InvoiceMetrics = {
      totalInvoices,
      totalAmount,
      paidAmount,
      pendingAmount,
      overdueAmount,
      averagePaymentTime,
      paymentTrends
    };

    return this.createSuccessResponse(metrics);
  }

  /**
   * Get overdue invoices
   */
  static async getOverdueInvoices(): Promise<APIResponse<typeof mockInvoices>> {
    await this.simulateDelay();
    const overdue = mockInvoices.filter(i => i.status === InvoiceStatus.OVERDUE);
    return this.createSuccessResponse(overdue);
  }

  /**
   * Get delivery analytics metrics
   */
  static async getDeliveryMetrics(timeRange?: TimeRange): Promise<APIResponse<DeliveryMetrics[]>> {
    await this.simulateDelay();
    
    // Filter loadouts by time range if provided
    let filteredLoadouts = mockLoadouts;
    if (timeRange) {
      filteredLoadouts = mockLoadouts.filter(loadout => {
        const loadoutDate = new Date(loadout.createdAt);
        return loadoutDate >= timeRange.start && loadoutDate <= timeRange.end;
      });
    }

    // Calculate delivery metrics using the utility function
    const metrics = calculateDeliveryMetrics(filteredLoadouts);
    
    return this.createSuccessResponse([metrics]);
  }
}