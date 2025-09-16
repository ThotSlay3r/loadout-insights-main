import { useState, useEffect, useCallback } from 'react';
import { CustomKPIConfig, KPIValidationError } from '../lib/types/kpi';
import { KPIStorageService } from '../lib/utils/kpi-storage';
import { validateKPIConfig } from '../lib/utils/kpi-validation';
import { KPICalculationEngine } from '../lib/utils/kpi-calculations';

interface UseKPIConfigReturn {
  kpis: CustomKPIConfig[];
  loading: boolean;
  error: string | null;
  saveKPI: (config: Partial<CustomKPIConfig>) => Promise<{ success: boolean; errors?: KPIValidationError[] }>;
  deleteKPI: (id: string) => Promise<void>;
  updateKPIPosition: (id: string, position: number) => Promise<void>;
  reorderKPIs: (orderedIds: string[]) => Promise<void>;
  calculateKPI: (config: CustomKPIConfig) => Promise<any>;
  refreshKPIs: () => void;
  clearAllKPIs: () => Promise<void>;
  exportKPIs: () => string;
  importKPIs: (jsonData: string) => Promise<{ success: boolean; error?: string }>;
}

export function useKPIConfig(dashboardData?: Record<string, any[]>): UseKPIConfigReturn {
  const [kpis, setKPIs] = useState<CustomKPIConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadKPIs = useCallback(() => {
    try {
      setLoading(true);
      setError(null);
      const loadedKPIs = KPIStorageService.getAllKPIs();
      setKPIs(loadedKPIs.sort((a, b) => a.position - b.position));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load KPIs');
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshKPIList = useCallback(() => {
    try {
      const loadedKPIs = KPIStorageService.getAllKPIs();
      setKPIs(loadedKPIs.sort((a, b) => a.position - b.position));
    } catch (err) {
      // Don't clear existing errors, just update the list if possible
      console.error('Failed to refresh KPI list:', err);
    }
  }, []);

  useEffect(() => {
    loadKPIs();
  }, [loadKPIs]);

  const saveKPI = useCallback(async (config: Partial<CustomKPIConfig>) => {
    try {
      const validationErrors = validateKPIConfig(config);
      if (validationErrors.length > 0) {
        return { success: false, errors: validationErrors };
      }

      const now = new Date();
      const fullConfig: CustomKPIConfig = {
        id: config.id || `kpi-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        title: config.title!,
        dataSource: config.dataSource!,
        calculation: config.calculation!,
        displayFormat: config.displayFormat!,
        color: config.color!,
        icon: config.icon!,
        position: config.position ?? KPIStorageService.getNextPosition(),
        filters: config.filters || [],
        refreshInterval: config.refreshInterval,
        createdAt: config.createdAt || now,
        updatedAt: now
      };

      KPIStorageService.saveKPI(fullConfig);
      refreshKPIList(); // Refresh the list
      return { success: true };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save KPI';
      setError(errorMessage);
      return { success: false, errors: [{ field: 'general', message: errorMessage }] };
    }
  }, [refreshKPIList]);

  const deleteKPI = useCallback(async (id: string) => {
    try {
      KPIStorageService.deleteKPI(id);
      refreshKPIList(); // Refresh the list without clearing errors
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete KPI';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [refreshKPIList]);

  const updateKPIPosition = useCallback(async (id: string, position: number) => {
    try {
      KPIStorageService.updateKPIPosition(id, position);
      refreshKPIList(); // Refresh the list
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update KPI position';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [refreshKPIList]);

  const reorderKPIs = useCallback(async (orderedIds: string[]) => {
    try {
      KPIStorageService.reorderKPIs(orderedIds);
      refreshKPIList(); // Refresh the list
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to reorder KPIs';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [refreshKPIList]);

  const calculateKPI = useCallback(async (config: CustomKPIConfig) => {
    try {
      if (!dashboardData) {
        throw new Error('Dashboard data not available');
      }

      const engine = new KPICalculationEngine(dashboardData);
      return engine.calculateKPI(config);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to calculate KPI';
      throw new Error(errorMessage);
    }
  }, [dashboardData]);

  const refreshKPIs = useCallback(() => {
    loadKPIs();
  }, [loadKPIs]);

  const clearAllKPIs = useCallback(async () => {
    try {
      KPIStorageService.clearAllKPIs();
      refreshKPIList(); // Refresh the list
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to clear KPIs';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [refreshKPIList]);

  const exportKPIs = useCallback(() => {
    return KPIStorageService.exportKPIs();
  }, []);

  const importKPIs = useCallback(async (jsonData: string) => {
    try {
      KPIStorageService.importKPIs(jsonData);
      refreshKPIList(); // Refresh the list
      return { success: true };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to import KPIs';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  }, [refreshKPIList]);

  return {
    kpis,
    loading,
    error,
    saveKPI,
    deleteKPI,
    updateKPIPosition,
    reorderKPIs,
    calculateKPI,
    refreshKPIs,
    clearAllKPIs,
    exportKPIs,
    importKPIs
  };
}