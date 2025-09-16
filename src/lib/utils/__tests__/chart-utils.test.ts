import { describe, it, expect } from 'vitest';
import {
  transformStatusDataForChart,
  calculateStatusBreakdown,
  formatPercentage,
  formatTrend,
  STATUS_COLORS,
  STATUS_LABELS,
} from '../chart-utils';
import { LoadoutStatus, LoadoutStatusData } from '../../types';

describe('chart-utils', () => {
  const mockStatusData: LoadoutStatusData[] = [
    {
      status: LoadoutStatus.DELIVERED,
      count: 142,
      percentage: 91.0,
      trend: 5.2,
    },
    {
      status: LoadoutStatus.IN_PROGRESS,
      count: 12,
      percentage: 7.7,
      trend: -1.8,
    },
    {
      status: LoadoutStatus.CREATED,
      count: 2,
      percentage: 1.3,
      trend: -3.4,
    },
  ];

  describe('transformStatusDataForChart', () => {
    it('should transform status data correctly', () => {
      const result = transformStatusDataForChart(mockStatusData);
      
      expect(result).toHaveLength(3);
      expect(result[0]).toEqual({
        name: 'Delivered',
        value: 142,
        percentage: 91.0,
        trend: 5.2,
        color: STATUS_COLORS[LoadoutStatus.DELIVERED],
        status: LoadoutStatus.DELIVERED,
      });
    });

    it('should handle empty array', () => {
      const result = transformStatusDataForChart([]);
      expect(result).toEqual([]);
    });

    it('should use correct colors and labels', () => {
      const result = transformStatusDataForChart(mockStatusData);
      
      expect(result[0].color).toBe('#10b981');
      expect(result[0].name).toBe('Delivered');
      expect(result[1].color).toBe('#f59e0b');
      expect(result[1].name).toBe('In Progress');
    });
  });

  describe('calculateStatusBreakdown', () => {
    const mockLoadouts = [
      { id: '1', status: LoadoutStatus.DELIVERED },
      { id: '2', status: LoadoutStatus.DELIVERED },
      { id: '3', status: LoadoutStatus.IN_PROGRESS },
      { id: '4', status: LoadoutStatus.CREATED },
    ];

    it('should calculate status breakdown correctly', () => {
      const result = calculateStatusBreakdown(mockLoadouts);
      
      expect(result).toHaveLength(3);
      
      const deliveredStatus = result.find(item => item.status === LoadoutStatus.DELIVERED);
      expect(deliveredStatus).toEqual({
        status: LoadoutStatus.DELIVERED,
        count: 2,
        percentage: 50.0,
        trend: 0,
      });
      
      const inProgressStatus = result.find(item => item.status === LoadoutStatus.IN_PROGRESS);
      expect(inProgressStatus).toEqual({
        status: LoadoutStatus.IN_PROGRESS,
        count: 1,
        percentage: 25.0,
        trend: 0,
      });
    });

    it('should handle empty loadouts array', () => {
      const result = calculateStatusBreakdown([]);
      expect(result).toEqual([]);
    });

    it('should handle single status', () => {
      const singleStatusLoadouts = [
        { id: '1', status: LoadoutStatus.DELIVERED },
        { id: '2', status: LoadoutStatus.DELIVERED },
      ];
      
      const result = calculateStatusBreakdown(singleStatusLoadouts);
      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        status: LoadoutStatus.DELIVERED,
        count: 2,
        percentage: 100.0,
        trend: 0,
      });
    });
  });

  describe('formatPercentage', () => {
    it('should format percentage with default decimals', () => {
      expect(formatPercentage(91.0)).toBe('91.0%');
      expect(formatPercentage(7.7)).toBe('7.7%');
    });

    it('should format percentage with custom decimals', () => {
      expect(formatPercentage(91.123, 2)).toBe('91.12%');
      expect(formatPercentage(7.789, 0)).toBe('8%');
    });

    it('should handle zero and negative values', () => {
      expect(formatPercentage(0)).toBe('0.0%');
      expect(formatPercentage(-5.5)).toBe('-5.5%');
    });
  });

  describe('formatTrend', () => {
    it('should format positive trend', () => {
      const result = formatTrend(5.2);
      expect(result.text).toBe('+5.2%');
      expect(result.color).toBe('text-green-600');
    });

    it('should format negative trend', () => {
      const result = formatTrend(-1.8);
      expect(result.text).toBe('-1.8%');
      expect(result.color).toBe('text-red-600');
    });

    it('should format zero trend', () => {
      const result = formatTrend(0);
      expect(result.text).toBe('0.0%');
      expect(result.color).toBe('text-gray-600');
    });

    it('should handle decimal precision', () => {
      const result = formatTrend(5.123456);
      expect(result.text).toBe('+5.1%');
    });
  });

  describe('STATUS_COLORS', () => {
    it('should have colors for all status types', () => {
      expect(STATUS_COLORS[LoadoutStatus.DELIVERED]).toBe('#10b981');
      expect(STATUS_COLORS[LoadoutStatus.IN_PROGRESS]).toBe('#f59e0b');
      expect(STATUS_COLORS[LoadoutStatus.CREATED]).toBe('#3b82f6');
      expect(STATUS_COLORS[LoadoutStatus.CANCELLED]).toBe('#ef4444');
    });
  });

  describe('STATUS_LABELS', () => {
    it('should have human-readable labels for all status types', () => {
      expect(STATUS_LABELS[LoadoutStatus.DELIVERED]).toBe('Delivered');
      expect(STATUS_LABELS[LoadoutStatus.IN_PROGRESS]).toBe('In Progress');
      expect(STATUS_LABELS[LoadoutStatus.CREATED]).toBe('Created');
      expect(STATUS_LABELS[LoadoutStatus.CANCELLED]).toBe('Cancelled');
    });
  });
});