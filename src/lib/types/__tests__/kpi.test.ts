import { describe, it, expect } from 'vitest';
import { 
  CustomKPIConfig, 
  KPICalculation, 
  DisplayFormat, 
  FilterConfig,
  KPI_DATA_SOURCES,
  KPI_FIELDS,
  KPI_ICONS
} from '../kpi';

describe('KPI Types', () => {
  describe('CustomKPIConfig', () => {
    it('should have all required properties', () => {
      const config: CustomKPIConfig = {
        id: 'test-kpi',
        title: 'Test KPI',
        dataSource: 'loadouts',
        calculation: {
          type: 'count',
          field: 'id'
        },
        displayFormat: {
          type: 'number',
          decimals: 0,
          showTrend: true
        },
        color: '#18c3b2',
        icon: 'TrendingUp',
        position: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      expect(config.id).toBe('test-kpi');
      expect(config.title).toBe('Test KPI');
      expect(config.dataSource).toBe('loadouts');
      expect(config.calculation.type).toBe('count');
      expect(config.displayFormat.type).toBe('number');
    });

    it('should support optional properties', () => {
      const config: CustomKPIConfig = {
        id: 'test-kpi',
        title: 'Test KPI',
        dataSource: 'loadouts',
        calculation: {
          type: 'custom',
          field: 'amount',
          customFormula: 'SUM(amount) / COUNT',
          aggregationPeriod: 'month'
        },
        displayFormat: {
          type: 'currency',
          decimals: 2,
          prefix: '$',
          suffix: ' USD',
          showTrend: false
        },
        color: '#18c3b2',
        icon: 'DollarSign',
        position: 1,
        filters: [
          {
            field: 'status',
            operator: 'equals',
            value: 'delivered'
          }
        ],
        refreshInterval: 30000,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      expect(config.calculation.customFormula).toBe('SUM(amount) / COUNT');
      expect(config.calculation.aggregationPeriod).toBe('month');
      expect(config.displayFormat.prefix).toBe('$');
      expect(config.displayFormat.suffix).toBe(' USD');
      expect(config.filters).toHaveLength(1);
      expect(config.refreshInterval).toBe(30000);
    });
  });

  describe('KPICalculation', () => {
    it('should support all calculation types', () => {
      const calculations: KPICalculation[] = [
        { type: 'count', field: 'id' },
        { type: 'sum', field: 'amount' },
        { type: 'average', field: 'deliveryTime' },
        { type: 'percentage', field: 'onTimeDelivery' },
        { type: 'custom', field: 'amount', customFormula: 'SUM(amount) * 0.1' }
      ];

      expect(calculations).toHaveLength(5);
      expect(calculations[0].type).toBe('count');
      expect(calculations[4].customFormula).toBe('SUM(amount) * 0.1');
    });
  });

  describe('DisplayFormat', () => {
    it('should support all format types', () => {
      const formats: DisplayFormat[] = [
        { type: 'number', decimals: 0, showTrend: true },
        { type: 'currency', decimals: 2, showTrend: false },
        { type: 'percentage', decimals: 1, showTrend: true }
      ];

      expect(formats).toHaveLength(3);
      expect(formats[1].type).toBe('currency');
      expect(formats[2].decimals).toBe(1);
    });
  });

  describe('FilterConfig', () => {
    it('should support all filter operators', () => {
      const filters: FilterConfig[] = [
        { field: 'status', operator: 'equals', value: 'delivered' },
        { field: 'amount', operator: 'greater_than', value: 100 },
        { field: 'customer', operator: 'contains', value: 'acme' },
        { field: 'type', operator: 'not_equals', value: 'cancelled' },
        { field: 'deliveryTime', operator: 'less_than', value: 24 }
      ];

      expect(filters).toHaveLength(5);
      expect(filters[0].operator).toBe('equals');
      expect(filters[1].value).toBe(100);
      expect(filters[2].operator).toBe('contains');
    });
  });

  describe('Constants', () => {
    it('should have valid data sources', () => {
      expect(KPI_DATA_SOURCES).toHaveLength(4);
      expect(KPI_DATA_SOURCES[0].value).toBe('loadouts');
      expect(KPI_DATA_SOURCES[0].label).toBe('Loadouts');
    });

    it('should have fields for each data source', () => {
      expect(KPI_FIELDS.loadouts).toBeDefined();
      expect(KPI_FIELDS.invoices).toBeDefined();
      expect(KPI_FIELDS.deliveries).toBeDefined();
      expect(KPI_FIELDS.skus).toBeDefined();
      
      expect(KPI_FIELDS.loadouts.length).toBeGreaterThan(0);
      expect(KPI_FIELDS.invoices.length).toBeGreaterThan(0);
    });

    it('should have available icons', () => {
      expect(KPI_ICONS).toContain('TrendingUp');
      expect(KPI_ICONS).toContain('DollarSign');
      expect(KPI_ICONS).toContain('Package');
      expect(KPI_ICONS.length).toBeGreaterThan(5);
    });
  });
});