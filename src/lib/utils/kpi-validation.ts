import { CustomKPIConfig, KPIValidationError, KPI_DATA_SOURCES, KPI_FIELDS } from '../types/kpi';

export function validateKPIConfig(config: Partial<CustomKPIConfig>): KPIValidationError[] {
  const errors: KPIValidationError[] = [];

  // Validate title
  if (!config.title || config.title.trim().length === 0) {
    errors.push({ field: 'title', message: 'Title is required' });
  } else if (config.title.length > 50) {
    errors.push({ field: 'title', message: 'Title must be 50 characters or less' });
  }

  // Validate data source
  if (!config.dataSource) {
    errors.push({ field: 'dataSource', message: 'Data source is required' });
  } else if (!KPI_DATA_SOURCES.some(ds => ds.value === config.dataSource)) {
    errors.push({ field: 'dataSource', message: 'Invalid data source' });
  }

  // Validate calculation
  if (!config.calculation) {
    errors.push({ field: 'calculation', message: 'Calculation configuration is required' });
  } else {
    const calc = config.calculation;
    
    if (!calc.type) {
      errors.push({ field: 'calculation.type', message: 'Calculation type is required' });
    }

    if (!calc.field) {
      errors.push({ field: 'calculation.field', message: 'Field is required' });
    } else if (config.dataSource) {
      // Validate field exists for the selected data source
      const availableFields = KPI_FIELDS[config.dataSource as keyof typeof KPI_FIELDS];
      if (availableFields && !availableFields.some(f => f.value === calc.field)) {
        errors.push({ field: 'calculation.field', message: 'Invalid field for selected data source' });
      }
    }

    if (calc.type === 'custom' && (!calc.customFormula || calc.customFormula.trim().length === 0)) {
      errors.push({ field: 'calculation.customFormula', message: 'Custom formula is required for custom calculation type' });
    }
  }

  // Validate display format
  if (!config.displayFormat) {
    errors.push({ field: 'displayFormat', message: 'Display format is required' });
  } else {
    const format = config.displayFormat;
    
    if (!format.type) {
      errors.push({ field: 'displayFormat.type', message: 'Display format type is required' });
    }

    if (format.decimals < 0 || format.decimals > 4) {
      errors.push({ field: 'displayFormat.decimals', message: 'Decimals must be between 0 and 4' });
    }
  }

  // Validate color
  if (!config.color) {
    errors.push({ field: 'color', message: 'Color is required' });
  } else if (!/^#[0-9A-F]{6}$/i.test(config.color)) {
    errors.push({ field: 'color', message: 'Color must be a valid hex color code' });
  }

  // Validate icon
  if (!config.icon) {
    errors.push({ field: 'icon', message: 'Icon is required' });
  }

  // Validate position
  if (config.position !== undefined && (config.position < 0 || config.position > 100)) {
    errors.push({ field: 'position', message: 'Position must be between 0 and 100' });
  }

  // Validate refresh interval
  if (config.refreshInterval !== undefined && config.refreshInterval < 5000) {
    errors.push({ field: 'refreshInterval', message: 'Refresh interval must be at least 5 seconds' });
  }

  return errors;
}

export function isValidKPIConfig(config: Partial<CustomKPIConfig>): config is CustomKPIConfig {
  return validateKPIConfig(config).length === 0;
}