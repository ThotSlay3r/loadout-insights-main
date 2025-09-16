import { CustomKPIConfig, KPICalculationResult, FilterConfig } from '../types/kpi';
import { Loadout, Invoice, DeliveryInfo, SKUPerformance } from '../types';

type DataRecord = Loadout | Invoice | DeliveryInfo | SKUPerformance | any;

export class KPICalculationEngine {
  private data: Record<string, DataRecord[]> = {};

  constructor(data: Record<string, DataRecord[]>) {
    this.data = data;
  }

  calculateKPI(config: CustomKPIConfig): KPICalculationResult {
    try {
      const sourceData = this.data[config.dataSource];
      if (!sourceData || sourceData.length === 0) {
        return {
          value: 0,
          formattedValue: this.formatValue(0, config.displayFormat),
          error: 'No data available'
        };
      }

      // Apply filters
      const filteredData = this.applyFilters(sourceData, config.filters || []);
      
      // Calculate value based on calculation type
      const currentValue = this.performCalculation(filteredData, config);
      
      // Calculate trend if needed
      let trend: number | undefined;
      if (config.displayFormat.showTrend) {
        trend = this.calculateTrend(config, currentValue);
      }

      return {
        value: currentValue,
        trend,
        formattedValue: this.formatValue(currentValue, config.displayFormat)
      };
    } catch (error) {
      return {
        value: 0,
        formattedValue: this.formatValue(0, config.displayFormat),
        error: error instanceof Error ? error.message : 'Calculation error'
      };
    }
  }

  private applyFilters(data: DataRecord[], filters: FilterConfig[]): DataRecord[] {
    return data.filter(record => {
      return filters.every(filter => {
        const fieldValue = this.getFieldValue(record, filter.field);
        return this.evaluateFilter(fieldValue, filter);
      });
    });
  }

  private evaluateFilter(value: any, filter: FilterConfig): boolean {
    switch (filter.operator) {
      case 'equals':
        return value === filter.value;
      case 'not_equals':
        return value !== filter.value;
      case 'greater_than':
        return Number(value) > Number(filter.value);
      case 'less_than':
        return value !== null && value !== undefined && Number(value) < Number(filter.value);
      case 'contains':
        return String(value).toLowerCase().includes(String(filter.value).toLowerCase());
      default:
        return true;
    }
  }

  private performCalculation(data: DataRecord[], config: CustomKPIConfig): number {
    const { calculation } = config;

    switch (calculation.type) {
      case 'count':
        return data.length;

      case 'sum':
        return data.reduce((sum, record) => {
          const value = this.getFieldValue(record, calculation.field);
          return sum + (Number(value) || 0);
        }, 0);

      case 'average':
        if (data.length === 0) return 0;
        const sum = data.reduce((total, record) => {
          const value = this.getFieldValue(record, calculation.field);
          return total + (Number(value) || 0);
        }, 0);
        return sum / data.length;

      case 'percentage':
        if (data.length === 0) return 0;
        const trueCount = data.filter(record => {
          const value = this.getFieldValue(record, calculation.field);
          return Boolean(value);
        }).length;
        return (trueCount / data.length) * 100;

      case 'custom':
        return this.evaluateCustomFormula(data, calculation.customFormula || '');

      default:
        throw new Error(`Unsupported calculation type: ${calculation.type}`);
    }
  }

  private evaluateCustomFormula(data: DataRecord[], formula: string): number {
    // Simple formula evaluation - in a real implementation, you'd want a more robust parser
    try {
      // Replace common variables with actual calculations
      let processedFormula = formula
        .replace(/COUNT/g, data.length.toString())
        .replace(/SUM\((\w+)\)/g, (_, field) => {
          const sum = data.reduce((total, record) => {
            const value = this.getFieldValue(record, field);
            return total + (Number(value) || 0);
          }, 0);
          return sum.toString();
        })
        .replace(/AVG\((\w+)\)/g, (_, field) => {
          if (data.length === 0) return '0';
          const sum = data.reduce((total, record) => {
            const value = this.getFieldValue(record, field);
            return total + (Number(value) || 0);
          }, 0);
          return (sum / data.length).toString();
        });

      // Evaluate the processed formula (basic math operations only)
      const result = Function(`"use strict"; return (${processedFormula})`)();
      return Number(result) || 0;
    } catch (error) {
      throw new Error('Invalid custom formula');
    }
  }

  private calculateTrend(config: CustomKPIConfig, currentValue: number): number {
    // For demo purposes, generate a random trend between -20% and +20%
    // In a real implementation, you'd compare with historical data
    const trendPercentage = (Math.random() - 0.5) * 40;
    return trendPercentage;
  }

  private getFieldValue(record: DataRecord, field: string): any {
    // Handle nested field access (e.g., "invoice.amount")
    const fieldParts = field.split('.');
    let value = record;
    
    for (const part of fieldParts) {
      if (value && typeof value === 'object' && part in value) {
        value = value[part];
      } else {
        return undefined;
      }
    }
    
    return value;
  }

  private formatValue(value: number, format: CustomKPIConfig['displayFormat']): string {
    let formattedValue: string;

    switch (format.type) {
      case 'currency':
        formattedValue = new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: format.decimals,
          maximumFractionDigits: format.decimals
        }).format(value);
        break;

      case 'percentage':
        formattedValue = new Intl.NumberFormat('en-US', {
          style: 'percent',
          minimumFractionDigits: format.decimals,
          maximumFractionDigits: format.decimals
        }).format(value / 100);
        break;

      case 'number':
      default:
        formattedValue = new Intl.NumberFormat('en-US', {
          minimumFractionDigits: format.decimals,
          maximumFractionDigits: format.decimals
        }).format(value);
        break;
    }

    // Add prefix and suffix
    if (format.prefix) {
      formattedValue = format.prefix + formattedValue;
    }
    if (format.suffix) {
      formattedValue = formattedValue + format.suffix;
    }

    return formattedValue;
  }
}