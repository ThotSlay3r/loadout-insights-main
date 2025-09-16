import { useState, useCallback, useMemo, useEffect } from 'react';
import { LoadoutStatus, TimeRange } from '@/lib/types';

export interface DashboardFilters {
  // Time-based filters
  dateRange?: TimeRange;
  quickDateRange?: 'today' | 'week' | 'month' | 'quarter' | 'year' | 'custom';
  
  // Entity filters
  customerId?: string;
  salespersonId?: string;
  category?: string;
  
  // Status filters
  loadoutStatus?: LoadoutStatus[];
  invoiceStatus?: string[];
  
  // Search and text filters
  search?: string;
  
  // Numeric filters
  minRevenue?: number;
  maxRevenue?: number;
  minQuantity?: number;
  maxQuantity?: number;
}

export interface FilterPreset {
  id: string;
  name: string;
  description?: string;
  filters: DashboardFilters;
  isDefault?: boolean;
}

export interface UseDashboardFiltersOptions {
  persistToStorage?: boolean;
  storageKey?: string;
  defaultFilters?: DashboardFilters;
  presets?: FilterPreset[];
}

export interface UseDashboardFiltersReturn {
  // Current filters
  filters: DashboardFilters;
  
  // Filter actions
  setFilters: (filters: Partial<DashboardFilters>) => void;
  updateFilter: <K extends keyof DashboardFilters>(key: K, value: DashboardFilters[K]) => void;
  clearFilters: () => void;
  resetToDefault: () => void;
  
  // Date range helpers
  setQuickDateRange: (range: DashboardFilters['quickDateRange']) => void;
  setCustomDateRange: (start: Date, end: Date) => void;
  
  // Filter presets
  presets: FilterPreset[];
  activePreset: FilterPreset | null;
  applyPreset: (presetId: string) => void;
  saveAsPreset: (name: string, description?: string) => void;
  deletePreset: (presetId: string) => void;
  
  // Filter state
  hasActiveFilters: boolean;
  filterCount: number;
  
  // Validation
  isValidDateRange: boolean;
  filterErrors: Record<string, string>;
}

const DEFAULT_FILTERS: DashboardFilters = {
  quickDateRange: 'month',
  dateRange: {
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
    end: new Date(),
  },
};

const DEFAULT_PRESETS: FilterPreset[] = [
  {
    id: 'today',
    name: 'Today',
    description: 'Data from today only',
    filters: { quickDateRange: 'today' },
  },
  {
    id: 'this-week',
    name: 'This Week',
    description: 'Data from the current week',
    filters: { quickDateRange: 'week' },
  },
  {
    id: 'this-month',
    name: 'This Month',
    description: 'Data from the current month',
    filters: { quickDateRange: 'month' },
    isDefault: true,
  },
  {
    id: 'delivered-only',
    name: 'Delivered Only',
    description: 'Only show delivered loadouts',
    filters: { 
      quickDateRange: 'month',
      loadoutStatus: ['delivered'],
    },
  },
  {
    id: 'high-value',
    name: 'High Value Orders',
    description: 'Orders with revenue > $1000',
    filters: { 
      quickDateRange: 'month',
      minRevenue: 1000,
    },
  },
];

function getQuickDateRange(range: DashboardFilters['quickDateRange']): TimeRange {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  switch (range) {
    case 'today':
      return {
        start: today,
        end: new Date(today.getTime() + 24 * 60 * 60 * 1000 - 1),
      };
    
    case 'week':
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());
      return {
        start: weekStart,
        end: now,
      };
    
    case 'month':
      return {
        start: new Date(now.getFullYear(), now.getMonth(), 1),
        end: now,
      };
    
    case 'quarter':
      const quarterStart = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
      return {
        start: quarterStart,
        end: now,
      };
    
    case 'year':
      return {
        start: new Date(now.getFullYear(), 0, 1),
        end: now,
      };
    
    default:
      return DEFAULT_FILTERS.dateRange!;
  }
}

export function useDashboardFilters(options: UseDashboardFiltersOptions = {}): UseDashboardFiltersReturn {
  const {
    persistToStorage = true,
    storageKey = 'dashboard-filters',
    defaultFilters = DEFAULT_FILTERS,
    presets: customPresets = [],
  } = options;

  // Combine default and custom presets
  const allPresets = useMemo(() => [
    ...DEFAULT_PRESETS,
    ...customPresets,
  ], [customPresets]);

  // Load initial filters from storage or use defaults
  const [filters, setFiltersState] = useState<DashboardFilters>(() => {
    if (persistToStorage) {
      try {
        const stored = localStorage.getItem(storageKey);
        if (stored) {
          const parsed = JSON.parse(stored);
          // Convert date strings back to Date objects
          if (parsed.dateRange) {
            parsed.dateRange.start = new Date(parsed.dateRange.start);
            parsed.dateRange.end = new Date(parsed.dateRange.end);
          }
          return { ...defaultFilters, ...parsed };
        }
      } catch (error) {
        console.warn('Failed to load filters from storage:', error);
      }
    }
    return defaultFilters;
  });

  // Load custom presets from storage
  const [customPresetsState, setCustomPresetsState] = useState<FilterPreset[]>(() => {
    if (persistToStorage) {
      try {
        const stored = localStorage.getItem(`${storageKey}-presets`);
        if (stored) {
          const parsed = JSON.parse(stored);
          return Array.isArray(parsed) ? parsed : [];
        }
      } catch (error) {
        console.warn('Failed to load presets from storage:', error);
      }
    }
    return [];
  });

  const presets = useMemo(() => [
    ...allPresets,
    ...customPresetsState,
  ], [allPresets, customPresetsState]);

  // Persist filters to storage
  useEffect(() => {
    if (persistToStorage) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(filters));
      } catch (error) {
        console.warn('Failed to save filters to storage:', error);
      }
    }
  }, [filters, persistToStorage, storageKey]);

  // Persist custom presets to storage
  useEffect(() => {
    if (persistToStorage) {
      try {
        localStorage.setItem(`${storageKey}-presets`, JSON.stringify(customPresetsState));
      } catch (error) {
        console.warn('Failed to save presets to storage:', error);
      }
    }
  }, [customPresetsState, persistToStorage, storageKey]);

  // Update date range when quick range changes
  useEffect(() => {
    if (filters.quickDateRange && filters.quickDateRange !== 'custom') {
      const newDateRange = getQuickDateRange(filters.quickDateRange);
      setFiltersState(prev => ({
        ...prev,
        dateRange: newDateRange,
      }));
    }
  }, [filters.quickDateRange]);

  // Filter actions
  const setFilters = useCallback((newFilters: Partial<DashboardFilters>) => {
    setFiltersState(prev => ({
      ...prev,
      ...newFilters,
    }));
  }, []);

  const updateFilter = useCallback(<K extends keyof DashboardFilters>(
    key: K, 
    value: DashboardFilters[K]
  ) => {
    setFiltersState(prev => ({
      ...prev,
      [key]: value,
    }));
  }, []);

  const clearFilters = useCallback(() => {
    setFiltersState({});
  }, []);

  const resetToDefault = useCallback(() => {
    setFiltersState(defaultFilters);
  }, [defaultFilters]);

  // Date range helpers
  const setQuickDateRange = useCallback((range: DashboardFilters['quickDateRange']) => {
    updateFilter('quickDateRange', range);
  }, [updateFilter]);

  const setCustomDateRange = useCallback((start: Date, end: Date) => {
    setFiltersState(prev => ({
      ...prev,
      quickDateRange: 'custom',
      dateRange: { start, end },
    }));
  }, []);

  // Preset management
  const activePreset = useMemo(() => {
    return presets.find(preset => {
      // Check if current filters match this preset
      const presetKeys = Object.keys(preset.filters) as (keyof DashboardFilters)[];
      return presetKeys.every(key => {
        const presetValue = preset.filters[key];
        const currentValue = filters[key];
        
        // Handle array comparison
        if (Array.isArray(presetValue) && Array.isArray(currentValue)) {
          return presetValue.length === currentValue.length &&
                 presetValue.every(v => currentValue.includes(v));
        }
        
        return presetValue === currentValue;
      });
    }) || null;
  }, [filters, presets]);

  const applyPreset = useCallback((presetId: string) => {
    const preset = presets.find(p => p.id === presetId);
    if (preset) {
      setFiltersState(preset.filters);
    }
  }, [presets]);

  const saveAsPreset = useCallback((name: string, description?: string) => {
    const newPreset: FilterPreset = {
      id: `custom-${Date.now()}`,
      name,
      description,
      filters: { ...filters },
    };
    
    setCustomPresetsState(prev => [...prev, newPreset]);
  }, [filters]);

  const deletePreset = useCallback((presetId: string) => {
    setCustomPresetsState(prev => prev.filter(p => p.id !== presetId));
  }, []);

  // Filter state calculations
  const hasActiveFilters = useMemo(() => {
    const defaultKeys = Object.keys(defaultFilters) as (keyof DashboardFilters)[];
    const currentKeys = Object.keys(filters) as (keyof DashboardFilters)[];
    
    // Check if any non-default filters are set
    return currentKeys.some(key => {
      if (!defaultKeys.includes(key)) return true;
      
      const defaultValue = defaultFilters[key];
      const currentValue = filters[key];
      
      // Handle array comparison
      if (Array.isArray(defaultValue) && Array.isArray(currentValue)) {
        return defaultValue.length !== currentValue.length ||
               !defaultValue.every(v => currentValue.includes(v));
      }
      
      return defaultValue !== currentValue;
    });
  }, [filters, defaultFilters]);

  const filterCount = useMemo(() => {
    return Object.keys(filters).filter(key => {
      const value = filters[key as keyof DashboardFilters];
      return value !== undefined && value !== null && 
             (Array.isArray(value) ? value.length > 0 : true);
    }).length;
  }, [filters]);

  // Validation
  const isValidDateRange = useMemo(() => {
    if (!filters.dateRange) return true;
    return filters.dateRange.start <= filters.dateRange.end;
  }, [filters.dateRange]);

  const filterErrors = useMemo(() => {
    const errors: Record<string, string> = {};
    
    if (!isValidDateRange) {
      errors.dateRange = 'Start date must be before end date';
    }
    
    if (filters.minRevenue && filters.maxRevenue && filters.minRevenue > filters.maxRevenue) {
      errors.revenue = 'Minimum revenue must be less than maximum revenue';
    }
    
    if (filters.minQuantity && filters.maxQuantity && filters.minQuantity > filters.maxQuantity) {
      errors.quantity = 'Minimum quantity must be less than maximum quantity';
    }
    
    return errors;
  }, [filters, isValidDateRange]);

  return {
    // Current filters
    filters,
    
    // Filter actions
    setFilters,
    updateFilter,
    clearFilters,
    resetToDefault,
    
    // Date range helpers
    setQuickDateRange,
    setCustomDateRange,
    
    // Filter presets
    presets,
    activePreset,
    applyPreset,
    saveAsPreset,
    deletePreset,
    
    // Filter state
    hasActiveFilters,
    filterCount,
    
    // Validation
    isValidDateRange,
    filterErrors,
  };
}