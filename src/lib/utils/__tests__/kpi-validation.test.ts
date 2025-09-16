import { describe, it, expect } from 'vitest';
import { validateKPIConfig, isValidKPIConfig } from '../kpi-validation';
import { CustomKPIConfig } from '../../types/kpi';

describe('KPI Validation', () => {
  const validConfig: Partial<CustomKPIConfig> = {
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
    icon: 'TrendingUp'
  };

  describe('validateKPIConfig', () => {
    it('should return no errors for valid config', () => {
      const errors = validateKPIConfig(validConfig);
      expect(errors).toHaveLength(0);
    });

    it('should validate title requirements', () => {
      // Missing title
      let errors = validateKPIConfig({ ...validConfig, title: '' });
      expect(errors).toContainEqual({ field: 'title', message: 'Title is required' });

      // Title too long
      errors = validateKPIConfig({ 
        ...validConfig, 
        title: 'A'.repeat(51) 
      });
      expect(errors).toContainEqual({ 
        field: 'title', 
        message: 'Title must be 50 characters or less' 
      });
    });

    it('should validate data source requirements', () => {
      // Missing data source
      let errors = validateKPIConfig({ ...validConfig, dataSource: '' });
      expect(errors).toContainEqual({ 
        field: 'dataSource', 
        message: 'Data source is required' 
      });

      // Invalid data source
      errors = validateKPIConfig({ ...validConfig, dataSource: 'invalid' });
      expect(errors).toContainEqual({ 
        field: 'dataSource', 
        message: 'Invalid data source' 
      });
    });

    it('should validate calculation requirements', () => {
      // Missing calculation
      let errors = validateKPIConfig({ ...validConfig, calculation: undefined });
      expect(errors).toContainEqual({ 
        field: 'calculation', 
        message: 'Calculation configuration is required' 
      });

      // Missing calculation type
      errors = validateKPIConfig({ 
        ...validConfig, 
        calculation: { type: undefined as any, field: 'id' } 
      });
      expect(errors).toContainEqual({ 
        field: 'calculation.type', 
        message: 'Calculation type is required' 
      });

      // Missing field
      errors = validateKPIConfig({ 
        ...validConfig, 
        calculation: { type: 'count', field: '' } 
      });
      expect(errors).toContainEqual({ 
        field: 'calculation.field', 
        message: 'Field is required' 
      });

      // Invalid field for data source
      errors = validateKPIConfig({ 
        ...validConfig, 
        calculation: { type: 'count', field: 'invalidField' } 
      });
      expect(errors).toContainEqual({ 
        field: 'calculation.field', 
        message: 'Invalid field for selected data source' 
      });

      // Custom type without formula
      errors = validateKPIConfig({ 
        ...validConfig, 
        calculation: { type: 'custom', field: 'amount', customFormula: '' } 
      });
      expect(errors).toContainEqual({ 
        field: 'calculation.customFormula', 
        message: 'Custom formula is required for custom calculation type' 
      });
    });

    it('should validate display format requirements', () => {
      // Missing display format
      let errors = validateKPIConfig({ ...validConfig, displayFormat: undefined });
      expect(errors).toContainEqual({ 
        field: 'displayFormat', 
        message: 'Display format is required' 
      });

      // Missing format type
      errors = validateKPIConfig({ 
        ...validConfig, 
        displayFormat: { type: undefined as any, decimals: 0, showTrend: true } 
      });
      expect(errors).toContainEqual({ 
        field: 'displayFormat.type', 
        message: 'Display format type is required' 
      });

      // Invalid decimals
      errors = validateKPIConfig({ 
        ...validConfig, 
        displayFormat: { type: 'number', decimals: -1, showTrend: true } 
      });
      expect(errors).toContainEqual({ 
        field: 'displayFormat.decimals', 
        message: 'Decimals must be between 0 and 4' 
      });

      errors = validateKPIConfig({ 
        ...validConfig, 
        displayFormat: { type: 'number', decimals: 5, showTrend: true } 
      });
      expect(errors).toContainEqual({ 
        field: 'displayFormat.decimals', 
        message: 'Decimals must be between 0 and 4' 
      });
    });

    it('should validate color requirements', () => {
      // Missing color
      let errors = validateKPIConfig({ ...validConfig, color: '' });
      expect(errors).toContainEqual({ 
        field: 'color', 
        message: 'Color is required' 
      });

      // Invalid color format
      errors = validateKPIConfig({ ...validConfig, color: 'invalid' });
      expect(errors).toContainEqual({ 
        field: 'color', 
        message: 'Color must be a valid hex color code' 
      });

      errors = validateKPIConfig({ ...validConfig, color: '#gggggg' });
      expect(errors).toContainEqual({ 
        field: 'color', 
        message: 'Color must be a valid hex color code' 
      });
    });

    it('should validate icon requirements', () => {
      const errors = validateKPIConfig({ ...validConfig, icon: '' });
      expect(errors).toContainEqual({ 
        field: 'icon', 
        message: 'Icon is required' 
      });
    });

    it('should validate position range', () => {
      // Position too low
      let errors = validateKPIConfig({ ...validConfig, position: -1 });
      expect(errors).toContainEqual({ 
        field: 'position', 
        message: 'Position must be between 0 and 100' 
      });

      // Position too high
      errors = validateKPIConfig({ ...validConfig, position: 101 });
      expect(errors).toContainEqual({ 
        field: 'position', 
        message: 'Position must be between 0 and 100' 
      });
    });

    it('should validate refresh interval', () => {
      const errors = validateKPIConfig({ ...validConfig, refreshInterval: 1000 });
      expect(errors).toContainEqual({ 
        field: 'refreshInterval', 
        message: 'Refresh interval must be at least 5 seconds' 
      });
    });

    it('should return multiple errors for multiple issues', () => {
      const invalidConfig = {
        title: '',
        dataSource: '',
        color: 'invalid',
        icon: ''
      };

      const errors = validateKPIConfig(invalidConfig);
      expect(errors.length).toBeGreaterThan(3);
    });
  });

  describe('isValidKPIConfig', () => {
    it('should return true for valid config', () => {
      expect(isValidKPIConfig(validConfig)).toBe(true);
    });

    it('should return false for invalid config', () => {
      const invalidConfig = { ...validConfig, title: '' };
      expect(isValidKPIConfig(invalidConfig)).toBe(false);
    });

    it('should act as type guard', () => {
      if (isValidKPIConfig(validConfig)) {
        // TypeScript should recognize this as CustomKPIConfig
        expect(validConfig.title).toBeDefined();
        expect(validConfig.dataSource).toBeDefined();
      }
    });
  });
});