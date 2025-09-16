import { describe, it, expect, beforeEach } from 'vitest';
import { KPICalculationEngine } from '../kpi-calculations';
import { CustomKPIConfig } from '../../types/kpi';

describe('KPICalculationEngine', () => {
  let engine: KPICalculationEngine;
  let mockData: Record<string, any[]>;

  beforeEach(() => {
    mockData = {
      loadouts: [
        { id: '1', status: 'delivered', totalAmount: 100, deliveryTime: 24 },
        { id: '2', status: 'in-progress', totalAmount: 200, deliveryTime: 48 },
        { id: '3', status: 'delivered', totalAmount: 150, deliveryTime: 12 },
        { id: '4', status: 'cancelled', totalAmount: 75, deliveryTime: null }
      ],
      invoices: [
        { id: '1', amount: 100, status: 'paid' },
        { id: '2', amount: 200, status: 'pending' },
        { id: '3', amount: 150, status: 'paid' }
      ]
    };
    engine = new KPICalculationEngine(mockData);
  });

  describe('calculateKPI', () => {
    it('should handle empty data gracefully', () => {
      const emptyEngine = new KPICalculationEngine({ loadouts: [] });
      const config: CustomKPIConfig = {
        id: 'test',
        title: 'Test KPI',
        dataSource: 'loadouts',
        calculation: { type: 'count', field: 'id' },
        displayFormat: { type: 'number', decimals: 0, showTrend: false },
        color: '#18c3b2',
        icon: 'TrendingUp',
        position: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const result = emptyEngine.calculateKPI(config);
      expect(result.value).toBe(0);
      expect(result.error).toBe('No data available');
    });

    it('should calculate count correctly', () => {
      const config: CustomKPIConfig = {
        id: 'test',
        title: 'Total Loadouts',
        dataSource: 'loadouts',
        calculation: { type: 'count', field: 'id' },
        displayFormat: { type: 'number', decimals: 0, showTrend: false },
        color: '#18c3b2',
        icon: 'TrendingUp',
        position: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const result = engine.calculateKPI(config);
      expect(result.value).toBe(4);
      expect(result.formattedValue).toBe('4');
    });

    it('should calculate sum correctly', () => {
      const config: CustomKPIConfig = {
        id: 'test',
        title: 'Total Amount',
        dataSource: 'loadouts',
        calculation: { type: 'sum', field: 'totalAmount' },
        displayFormat: { type: 'currency', decimals: 2, showTrend: false },
        color: '#18c3b2',
        icon: 'DollarSign',
        position: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const result = engine.calculateKPI(config);
      expect(result.value).toBe(525); // 100 + 200 + 150 + 75
      expect(result.formattedValue).toBe('$525.00');
    });

    it('should calculate average correctly', () => {
      const config: CustomKPIConfig = {
        id: 'test',
        title: 'Average Delivery Time',
        dataSource: 'loadouts',
        calculation: { type: 'average', field: 'deliveryTime' },
        displayFormat: { type: 'number', decimals: 1, showTrend: false },
        color: '#18c3b2',
        icon: 'Clock',
        position: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const result = engine.calculateKPI(config);
      // (24 + 48 + 12 + 0) / 4 = 21
      expect(result.value).toBe(21);
      expect(result.formattedValue).toBe('21.0');
    });

    it('should calculate percentage correctly', () => {
      const config: CustomKPIConfig = {
        id: 'test',
        title: 'Delivery Success Rate',
        dataSource: 'loadouts',
        calculation: { type: 'percentage', field: 'status' },
        displayFormat: { type: 'percentage', decimals: 1, showTrend: false },
        color: '#18c3b2',
        icon: 'CheckCircle',
        position: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const result = engine.calculateKPI(config);
      // All 4 loadouts have a status, so 100%
      expect(result.value).toBe(100);
      expect(result.formattedValue).toBe('100.0%');
    });

    it('should handle custom formulas', () => {
      const config: CustomKPIConfig = {
        id: 'test',
        title: 'Average Order Value',
        dataSource: 'loadouts',
        calculation: { 
          type: 'custom', 
          field: 'totalAmount',
          customFormula: 'SUM(totalAmount) / COUNT'
        },
        displayFormat: { type: 'currency', decimals: 2, showTrend: false },
        color: '#18c3b2',
        icon: 'DollarSign',
        position: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const result = engine.calculateKPI(config);
      expect(result.value).toBe(131.25); // 525 / 4
      expect(result.formattedValue).toBe('$131.25');
    });

    it('should apply filters correctly', () => {
      const config: CustomKPIConfig = {
        id: 'test',
        title: 'Delivered Loadouts',
        dataSource: 'loadouts',
        calculation: { type: 'count', field: 'id' },
        displayFormat: { type: 'number', decimals: 0, showTrend: false },
        color: '#18c3b2',
        icon: 'CheckCircle',
        position: 0,
        filters: [{ field: 'status', operator: 'equals', value: 'delivered' }],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const result = engine.calculateKPI(config);
      expect(result.value).toBe(2); // Only 2 delivered loadouts
    });

    it('should handle multiple filters', () => {
      const config: CustomKPIConfig = {
        id: 'test',
        title: 'High Value Delivered',
        dataSource: 'loadouts',
        calculation: { type: 'count', field: 'id' },
        displayFormat: { type: 'number', decimals: 0, showTrend: false },
        color: '#18c3b2',
        icon: 'Target',
        position: 0,
        filters: [
          { field: 'status', operator: 'equals', value: 'delivered' },
          { field: 'totalAmount', operator: 'greater_than', value: 120 }
        ],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const result = engine.calculateKPI(config);
      expect(result.value).toBe(1); // Only loadout #3 (delivered + amount 150 > 120)
    });

    it('should format values with prefix and suffix', () => {
      const config: CustomKPIConfig = {
        id: 'test',
        title: 'Total Items',
        dataSource: 'loadouts',
        calculation: { type: 'count', field: 'id' },
        displayFormat: { 
          type: 'number', 
          decimals: 0, 
          showTrend: false,
          prefix: '# ',
          suffix: ' items'
        },
        color: '#18c3b2',
        icon: 'Package',
        position: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const result = engine.calculateKPI(config);
      expect(result.formattedValue).toBe('# 4 items');
    });

    it('should include trend when requested', () => {
      const config: CustomKPIConfig = {
        id: 'test',
        title: 'Total Loadouts',
        dataSource: 'loadouts',
        calculation: { type: 'count', field: 'id' },
        displayFormat: { type: 'number', decimals: 0, showTrend: true },
        color: '#18c3b2',
        icon: 'TrendingUp',
        position: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const result = engine.calculateKPI(config);
      expect(result.trend).toBeDefined();
      expect(typeof result.trend).toBe('number');
    });

    it('should handle calculation errors gracefully', () => {
      const config: CustomKPIConfig = {
        id: 'test',
        title: 'Invalid Formula',
        dataSource: 'loadouts',
        calculation: { 
          type: 'custom', 
          field: 'totalAmount',
          customFormula: 'INVALID_FUNCTION()'
        },
        displayFormat: { type: 'number', decimals: 0, showTrend: false },
        color: '#18c3b2',
        icon: 'TrendingUp',
        position: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const result = engine.calculateKPI(config);
      expect(result.value).toBe(0);
      expect(result.error).toBe('Invalid custom formula');
    });
  });

  describe('Filter Operations', () => {
    it('should handle equals filter', () => {
      const config: CustomKPIConfig = {
        id: 'test',
        title: 'Paid Invoices',
        dataSource: 'invoices',
        calculation: { type: 'count', field: 'id' },
        displayFormat: { type: 'number', decimals: 0, showTrend: false },
        color: '#18c3b2',
        icon: 'CheckCircle',
        position: 0,
        filters: [{ field: 'status', operator: 'equals', value: 'paid' }],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const result = engine.calculateKPI(config);
      expect(result.value).toBe(2);
    });

    it('should handle not_equals filter', () => {
      const config: CustomKPIConfig = {
        id: 'test',
        title: 'Non-Cancelled Loadouts',
        dataSource: 'loadouts',
        calculation: { type: 'count', field: 'id' },
        displayFormat: { type: 'number', decimals: 0, showTrend: false },
        color: '#18c3b2',
        icon: 'Package',
        position: 0,
        filters: [{ field: 'status', operator: 'not_equals', value: 'cancelled' }],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const result = engine.calculateKPI(config);
      expect(result.value).toBe(3);
    });

    it('should handle greater_than filter', () => {
      const config: CustomKPIConfig = {
        id: 'test',
        title: 'High Value Invoices',
        dataSource: 'invoices',
        calculation: { type: 'count', field: 'id' },
        displayFormat: { type: 'number', decimals: 0, showTrend: false },
        color: '#18c3b2',
        icon: 'DollarSign',
        position: 0,
        filters: [{ field: 'amount', operator: 'greater_than', value: 120 }],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const result = engine.calculateKPI(config);
      expect(result.value).toBe(2); // invoices with amount > 120
    });

    it('should handle less_than filter', () => {
      const config: CustomKPIConfig = {
        id: 'test',
        title: 'Fast Deliveries',
        dataSource: 'loadouts',
        calculation: { type: 'count', field: 'id' },
        displayFormat: { type: 'number', decimals: 0, showTrend: false },
        color: '#18c3b2',
        icon: 'Truck',
        position: 0,
        filters: [{ field: 'deliveryTime', operator: 'less_than', value: 25 }],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const result = engine.calculateKPI(config);
      expect(result.value).toBe(2); // deliveryTime < 25 (24, 12, and null/0)
    });

    it('should handle contains filter', () => {
      const dataWithNames = {
        customers: [
          { id: '1', name: 'Acme Corp', status: 'active' },
          { id: '2', name: 'Beta Inc', status: 'active' },
          { id: '3', name: 'Acme Industries', status: 'inactive' }
        ]
      };
      
      const engineWithNames = new KPICalculationEngine(dataWithNames);
      
      const config: CustomKPIConfig = {
        id: 'test',
        title: 'Acme Customers',
        dataSource: 'customers',
        calculation: { type: 'count', field: 'id' },
        displayFormat: { type: 'number', decimals: 0, showTrend: false },
        color: '#18c3b2',
        icon: 'Users',
        position: 0,
        filters: [{ field: 'name', operator: 'contains', value: 'acme' }],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const result = engineWithNames.calculateKPI(config);
      expect(result.value).toBe(2); // Case-insensitive contains 'acme'
    });
  });
});