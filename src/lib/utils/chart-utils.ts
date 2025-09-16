import { LoadoutStatusData, LoadoutStatus } from '../types';

/**
 * Transforms loadout status data for chart visualization
 */
export interface ChartStatusData {
  name: string;
  value: number;
  percentage: number;
  trend: number;
  color: string;
  status: LoadoutStatus;
}

/**
 * Color mapping for different loadout statuses
 */
export const STATUS_COLORS = {
  [LoadoutStatus.DELIVERED]: '#10b981', // green-500
  [LoadoutStatus.IN_PROGRESS]: '#f59e0b', // amber-500
  [LoadoutStatus.CREATED]: '#3b82f6', // blue-500
  [LoadoutStatus.CANCELLED]: '#ef4444', // red-500
} as const;

/**
 * Human-readable labels for loadout statuses
 */
export const STATUS_LABELS = {
  [LoadoutStatus.DELIVERED]: 'Delivered',
  [LoadoutStatus.IN_PROGRESS]: 'In Progress',
  [LoadoutStatus.CREATED]: 'Created',
  [LoadoutStatus.CANCELLED]: 'Cancelled',
} as const;

/**
 * Transforms LoadoutStatusData array into chart-ready format
 */
export function transformStatusDataForChart(statusData: LoadoutStatusData[]): ChartStatusData[] {
  return statusData.map(item => ({
    name: STATUS_LABELS[item.status],
    value: item.count,
    percentage: item.percentage,
    trend: item.trend,
    color: STATUS_COLORS[item.status],
    status: item.status,
  }));
}

/**
 * Calculates status breakdown from raw loadout data
 */
export function calculateStatusBreakdown(loadouts: any[]): LoadoutStatusData[] {
  const statusCounts = loadouts.reduce((acc, loadout) => {
    acc[loadout.status] = (acc[loadout.status] || 0) + 1;
    return acc;
  }, {} as Record<LoadoutStatus, number>);

  const total = loadouts.length;
  
  return Object.entries(statusCounts).map(([status, count]) => ({
    status: status as LoadoutStatus,
    count,
    percentage: total > 0 ? (count / total) * 100 : 0,
    trend: 0, // Would be calculated based on historical data in real implementation
  }));
}

/**
 * Formats percentage values for display
 */
export function formatPercentage(value: number, decimals: number = 1): string {
  return `${value.toFixed(decimals)}%`;
}

/**
 * Formats currency values for display
 */
export function formatCurrency(value: number, currency: string = 'USD', locale: string = 'en-US'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Formats large numbers with appropriate suffixes (K, M, B)
 */
export function formatCompactNumber(value: number, locale: string = 'en-US'): string {
  return new Intl.NumberFormat(locale, {
    notation: 'compact',
    compactDisplay: 'short',
  }).format(value);
}

/**
 * Formats trend values with appropriate sign and color
 */
export function formatTrend(trend: number): { text: string; color: string } {
  const sign = trend > 0 ? '+' : '';
  const color = trend > 0 ? 'text-green-600' : trend < 0 ? 'text-red-600' : 'text-gray-600';
  
  return {
    text: `${sign}${trend.toFixed(1)}%`,
    color,
  };
}

/**
 * Custom label formatter for donut chart
 */
export function renderCustomLabel(entry: ChartStatusData): string {
  return `${entry.name}: ${entry.value}`;
}

/**
 * Tooltip formatter for charts
 */
export function formatTooltipValue(value: number, name: string): [string, string] {
  return [value.toString(), name];
}