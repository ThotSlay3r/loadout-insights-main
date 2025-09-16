import { LoadoutStatus } from './loadout';

export interface LoadoutStatusData {
  status: LoadoutStatus;
  count: number;
  percentage: number;
  trend: number;
}

export interface SKUPerformance {
  sku: string;
  name: string;
  deliveredQuantity: number;
  deliveryFrequency: number;
  revenue: number;
  trend: number;
  category: string;
}

export interface PaymentTrend {
  period: string;
  amount: number;
  count: number;
}

export interface InvoiceMetrics {
  totalInvoices: number;
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  overdueAmount: number;
  averagePaymentTime: number;
  paymentTrends: PaymentTrend[];
}

export interface DeliveryMetrics {
  totalDeliveries: number;
  onTimeDeliveries: number;
  lateDeliveries: number;
  onTimeRate: number;
  averageDeliveryTime: number;
  deliveryTrends: DeliveryTrend[];
}

export interface DeliveryTrend {
  period: string;
  onTimeCount: number;
  lateCount: number;
  averageTime: number;
}

export interface RevenueData {
  period: string;
  revenue: number;
  loadoutCount: number;
  averageOrderValue: number;
}

export interface DashboardMetrics {
  totalLoadouts: number;
  deliveredLoadouts: number;
  inProgressLoadouts: number;
  totalRevenue: number;
  averageDeliveryTime: number;
  onTimeDeliveryRate: number;
  topSKUs: SKUPerformance[];
  statusBreakdown: LoadoutStatusData[];
  revenueByPeriod: RevenueData[];
  deliveryPerformance: DeliveryMetrics[];
}

export interface TimeRange {
  start: Date;
  end: Date;
}

export interface FilterConfig {
  field: string;
  operator: 'equals' | 'contains' | 'greater_than' | 'less_than' | 'between';
  value: any;
}