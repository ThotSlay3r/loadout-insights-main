import { Invoice, InvoiceStatus } from '../types/invoice';
import { InvoiceMetrics, PaymentTrend, TimeRange } from '../types/analytics';

/**
 * Format currency values with proper locale formatting
 */
export function formatCurrency(amount: number, currency: string = 'USD', locale: string = 'en-US'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Format percentage values with proper formatting
 */
export function formatPercentage(value: number, decimals: number = 1): string {
  return `${value.toFixed(decimals)}%`;
}

/**
 * Calculate invoice metrics from a list of invoices
 */
export function calculateInvoiceMetrics(invoices: Invoice[]): InvoiceMetrics {
  const totalInvoices = invoices.length;
  const totalAmount = invoices.reduce((sum, invoice) => sum + invoice.totalAmount, 0);
  
  const paidInvoices = invoices.filter(inv => inv.status === InvoiceStatus.PAID);
  const pendingInvoices = invoices.filter(inv => 
    inv.status === InvoiceStatus.SENT || inv.status === InvoiceStatus.DRAFT
  );
  const overdueInvoices = invoices.filter(inv => 
    inv.status === InvoiceStatus.OVERDUE || 
    (inv.status === InvoiceStatus.SENT && new Date() > inv.dueDate)
  );

  const paidAmount = paidInvoices.reduce((sum, invoice) => sum + invoice.totalAmount, 0);
  const pendingAmount = pendingInvoices.reduce((sum, invoice) => sum + invoice.totalAmount, 0);
  const overdueAmount = overdueInvoices.reduce((sum, invoice) => sum + invoice.totalAmount, 0);

  // Calculate average payment time (in days)
  const paidInvoicesWithPaymentTime = paidInvoices.filter(inv => inv.paidAt);
  const averagePaymentTime = paidInvoicesWithPaymentTime.length > 0
    ? paidInvoicesWithPaymentTime.reduce((sum, invoice) => {
        const paymentTime = Math.ceil(
          (new Date(invoice.paidAt!).getTime() - new Date(invoice.createdAt).getTime()) / (1000 * 60 * 60 * 24)
        );
        return sum + paymentTime;
      }, 0) / paidInvoicesWithPaymentTime.length
    : 0;

  // Generate payment trends (weekly aggregation)
  const paymentTrends = generatePaymentTrends(paidInvoices);

  return {
    totalInvoices,
    totalAmount,
    paidAmount,
    pendingAmount,
    overdueAmount,
    averagePaymentTime,
    paymentTrends,
  };
}

/**
 * Generate payment trends from paid invoices
 */
export function generatePaymentTrends(paidInvoices: Invoice[]): PaymentTrend[] {
  const trends: { [key: string]: { amount: number; count: number } } = {};

  paidInvoices.forEach(invoice => {
    if (invoice.paidAt) {
      const paidDate = new Date(invoice.paidAt);
      const weekStart = getWeekStart(paidDate);
      const weekKey = weekStart.toISOString().split('T')[0];

      if (!trends[weekKey]) {
        trends[weekKey] = { amount: 0, count: 0 };
      }

      trends[weekKey].amount += invoice.totalAmount;
      trends[weekKey].count += 1;
    }
  });

  return Object.entries(trends)
    .map(([period, data]) => ({
      period,
      amount: data.amount,
      count: data.count,
    }))
    .sort((a, b) => a.period.localeCompare(b.period));
}

/**
 * Get the start of the week for a given date (Monday)
 */
export function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
  return new Date(d.setDate(diff));
}

/**
 * Calculate payment collection rate
 */
export function calculateCollectionRate(invoices: Invoice[]): number {
  const totalInvoices = invoices.length;
  if (totalInvoices === 0) return 0;

  const paidInvoices = invoices.filter(inv => inv.status === InvoiceStatus.PAID).length;
  return (paidInvoices / totalInvoices) * 100;
}

/**
 * Calculate average invoice value
 */
export function calculateAverageInvoiceValue(invoices: Invoice[]): number {
  if (invoices.length === 0) return 0;
  const totalAmount = invoices.reduce((sum, invoice) => sum + invoice.totalAmount, 0);
  return totalAmount / invoices.length;
}

/**
 * Calculate overdue rate
 */
export function calculateOverdueRate(invoices: Invoice[]): number {
  const totalInvoices = invoices.length;
  if (totalInvoices === 0) return 0;

  const overdueInvoices = invoices.filter(inv => 
    inv.status === InvoiceStatus.OVERDUE || 
    (inv.status === InvoiceStatus.SENT && new Date() > inv.dueDate)
  ).length;

  return (overdueInvoices / totalInvoices) * 100;
}

/**
 * Filter invoices by time range
 */
export function filterInvoicesByTimeRange(invoices: Invoice[], timeRange: TimeRange): Invoice[] {
  return invoices.filter(invoice => {
    const invoiceDate = new Date(invoice.createdAt);
    return invoiceDate >= timeRange.start && invoiceDate <= timeRange.end;
  });
}

/**
 * Calculate revenue growth rate between two periods
 */
export function calculateRevenueGrowth(currentPeriodRevenue: number, previousPeriodRevenue: number): number {
  if (previousPeriodRevenue === 0) return currentPeriodRevenue > 0 ? 100 : 0;
  return ((currentPeriodRevenue - previousPeriodRevenue) / previousPeriodRevenue) * 100;
}

/**
 * Generate time-based revenue data for charts
 */
export function generateRevenueData(invoices: Invoice[], groupBy: 'day' | 'week' | 'month' = 'week'): Array<{
  period: string;
  revenue: number;
  count: number;
  averageValue: number;
}> {
  const revenueMap: { [key: string]: { revenue: number; count: number } } = {};

  invoices.forEach(invoice => {
    const date = new Date(invoice.createdAt);
    let periodKey: string;

    switch (groupBy) {
      case 'day':
        periodKey = date.toISOString().split('T')[0];
        break;
      case 'week':
        periodKey = getWeekStart(date).toISOString().split('T')[0];
        break;
      case 'month':
        periodKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        break;
      default:
        periodKey = getWeekStart(date).toISOString().split('T')[0];
    }

    if (!revenueMap[periodKey]) {
      revenueMap[periodKey] = { revenue: 0, count: 0 };
    }

    revenueMap[periodKey].revenue += invoice.totalAmount;
    revenueMap[periodKey].count += 1;
  });

  return Object.entries(revenueMap)
    .map(([period, data]) => ({
      period,
      revenue: data.revenue,
      count: data.count,
      averageValue: data.count > 0 ? data.revenue / data.count : 0,
    }))
    .sort((a, b) => a.period.localeCompare(b.period));
}