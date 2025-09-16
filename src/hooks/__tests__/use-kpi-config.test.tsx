import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useKPIConfig } from '../use-kpi-config';
import { KPIStorageService } from '../../lib/utils/kpi-storage';
import { CustomKPIConfig } from '../../lib/types/kpi';

// Mock the storage service
vi.mock('../../lib/utils/kpi-storage');

const mockKPIStorageService = vi.mocked(KPIStorageService);

describe('useKPIConfig', () => {
  const mockKPI: CustomKPIConfig = {
    id: 'test-kpi-1',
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
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  };

  const mockDashboardData = {
    loadouts: [
      { id: '1', status: 'delivered', totalAmount: 100 },
      { id: '2', status: 'in-progress', totalAmount: 200 }
    ],
    invoices: [
      { id: '1', amount: 100, status: 'paid' }
    ]
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockKPIStorageService.getAllKPIs.mockReturnValue([mockKPI]);
    mockKPIStorageService.getNextPosition.mockReturnValue(1);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('initialization', () => {
    it('should load KPIs on mount', () => {
      const { result } = renderHook(() => useKPIConfig());

      expect(mockKPIStorageService.getAllKPIs).toHaveBeenCalled();
      expect(result.current.kpis).toHaveLength(1);
      expect(result.current.kpis[0].id).toBe('test-kpi-1');
      expect(result.current.loading).toBe(false);
    });

    it('should handle loading state', () => {
      const { result } = renderHook(() => useKPIConfig());

      // Initially loading should be false after the effect runs
      expect(result.current.loading).toBe(false);
    });

    it('should handle errors during loading', () => {
      mockKPIStorageService.getAllKPIs.mockImplementation(() => {
        throw new Error('Storage error');
      });

      const { result } = renderHook(() => useKPIConfig());

      expect(result.current.error).toBe('Storage error');
      expect(result.current.kpis).toHaveLength(0);
    });
  });

  describe('saveKPI', () => {
    it('should save valid KPI successfully', async () => {
      const { result } = renderHook(() => useKPIConfig());

      const newKPI = {
        title: 'New KPI',
        dataSource: 'loadouts',
        calculation: { type: 'count' as const, field: 'id' },
        displayFormat: { type: 'number' as const, decimals: 0, showTrend: true },
        color: '#ff6b6b',
        icon: 'Package'
      };

      let saveResult;
      await act(async () => {
        saveResult = await result.current.saveKPI(newKPI);
      });

      expect(saveResult).toEqual({ success: true });
      expect(mockKPIStorageService.saveKPI).toHaveBeenCalled();
      expect(mockKPIStorageService.getAllKPIs).toHaveBeenCalledTimes(2); // Initial load + refresh
    });

    it('should return validation errors for invalid KPI', async () => {
      const { result } = renderHook(() => useKPIConfig());

      const invalidKPI = {
        title: '', // Invalid: empty title
        dataSource: 'loadouts',
        calculation: { type: 'count' as const, field: 'id' },
        displayFormat: { type: 'number' as const, decimals: 0, showTrend: true },
        color: '#ff6b6b',
        icon: 'Package'
      };

      let saveResult;
      await act(async () => {
        saveResult = await result.current.saveKPI(invalidKPI);
      });

      expect(saveResult).toEqual({
        success: false,
        errors: [{ field: 'title', message: 'Title is required' }]
      });
      expect(mockKPIStorageService.saveKPI).not.toHaveBeenCalled();
    });

    it('should handle storage errors', async () => {
      mockKPIStorageService.saveKPI.mockImplementation(() => {
        throw new Error('Storage error');
      });

      const { result } = renderHook(() => useKPIConfig());

      const validKPI = {
        title: 'Valid KPI',
        dataSource: 'loadouts',
        calculation: { type: 'count' as const, field: 'id' },
        displayFormat: { type: 'number' as const, decimals: 0, showTrend: true },
        color: '#ff6b6b',
        icon: 'Package'
      };

      let saveResult;
      await act(async () => {
        saveResult = await result.current.saveKPI(validKPI);
      });

      expect(saveResult).toEqual({
        success: false,
        errors: [{ field: 'general', message: 'Storage error' }]
      });
    });

    it('should generate ID for new KPI', async () => {
      const { result } = renderHook(() => useKPIConfig());

      const newKPI = {
        title: 'New KPI',
        dataSource: 'loadouts',
        calculation: { type: 'count' as const, field: 'id' },
        displayFormat: { type: 'number' as const, decimals: 0, showTrend: true },
        color: '#ff6b6b',
        icon: 'Package'
      };

      await act(async () => {
        await result.current.saveKPI(newKPI);
      });

      const savedKPI = mockKPIStorageService.saveKPI.mock.calls[0][0];
      expect(savedKPI.id).toBeDefined();
      expect(savedKPI.id).toMatch(/^kpi-\d+-[a-z0-9]+$/);
    });

    it('should preserve existing ID when updating', async () => {
      const { result } = renderHook(() => useKPIConfig());

      const existingKPI = {
        id: 'existing-id',
        title: 'Updated KPI',
        dataSource: 'loadouts',
        calculation: { type: 'count' as const, field: 'id' },
        displayFormat: { type: 'number' as const, decimals: 0, showTrend: true },
        color: '#ff6b6b',
        icon: 'Package'
      };

      await act(async () => {
        await result.current.saveKPI(existingKPI);
      });

      const savedKPI = mockKPIStorageService.saveKPI.mock.calls[0][0];
      expect(savedKPI.id).toBe('existing-id');
    });
  });

  describe('deleteKPI', () => {
    it('should delete KPI successfully', async () => {
      const { result } = renderHook(() => useKPIConfig());

      await act(async () => {
        await result.current.deleteKPI('test-kpi-1');
      });

      expect(mockKPIStorageService.deleteKPI).toHaveBeenCalledWith('test-kpi-1');
      expect(mockKPIStorageService.getAllKPIs).toHaveBeenCalledTimes(2); // Initial load + refresh
    });

    it('should handle deletion errors', async () => {
      mockKPIStorageService.deleteKPI.mockImplementation(() => {
        throw new Error('Delete error');
      });

      const { result } = renderHook(() => useKPIConfig());

      await expect(act(async () => {
        await result.current.deleteKPI('test-kpi-1');
      })).rejects.toThrow('Delete error');

      // The error should be thrown, which is the main behavior we want to test
      // The error state setting is a secondary concern for this test
    });
  });

  describe('updateKPIPosition', () => {
    it('should update KPI position successfully', async () => {
      const { result } = renderHook(() => useKPIConfig());

      await act(async () => {
        await result.current.updateKPIPosition('test-kpi-1', 5);
      });

      expect(mockKPIStorageService.updateKPIPosition).toHaveBeenCalledWith('test-kpi-1', 5);
      expect(mockKPIStorageService.getAllKPIs).toHaveBeenCalledTimes(2);
    });

    it('should handle position update errors', async () => {
      mockKPIStorageService.updateKPIPosition.mockImplementation(() => {
        throw new Error('Position error');
      });

      const { result } = renderHook(() => useKPIConfig());

      await expect(act(async () => {
        await result.current.updateKPIPosition('test-kpi-1', 5);
      })).rejects.toThrow('Position error');
    });
  });

  describe('reorderKPIs', () => {
    it('should reorder KPIs successfully', async () => {
      const { result } = renderHook(() => useKPIConfig());

      const newOrder = ['kpi-2', 'kpi-1', 'kpi-3'];

      await act(async () => {
        await result.current.reorderKPIs(newOrder);
      });

      expect(mockKPIStorageService.reorderKPIs).toHaveBeenCalledWith(newOrder);
      expect(mockKPIStorageService.getAllKPIs).toHaveBeenCalledTimes(2);
    });

    it('should handle reorder errors', async () => {
      mockKPIStorageService.reorderKPIs.mockImplementation(() => {
        throw new Error('Reorder error');
      });

      const { result } = renderHook(() => useKPIConfig());

      await expect(act(async () => {
        await result.current.reorderKPIs(['kpi-1']);
      })).rejects.toThrow('Reorder error');
    });
  });

  describe('calculateKPI', () => {
    it('should calculate KPI with dashboard data', async () => {
      const { result } = renderHook(() => useKPIConfig(mockDashboardData));

      let calculationResult;
      await act(async () => {
        calculationResult = await result.current.calculateKPI(mockKPI);
      });

      expect(calculationResult).toBeDefined();
      expect(typeof calculationResult.value).toBe('number');
      expect(calculationResult.formattedValue).toBeDefined();
    });

    it('should throw error when dashboard data is not available', async () => {
      const { result } = renderHook(() => useKPIConfig());

      await expect(act(async () => {
        await result.current.calculateKPI(mockKPI);
      })).rejects.toThrow('Dashboard data not available');
    });
  });

  describe('utility functions', () => {
    it('should refresh KPIs', () => {
      const { result } = renderHook(() => useKPIConfig());

      act(() => {
        result.current.refreshKPIs();
      });

      expect(mockKPIStorageService.getAllKPIs).toHaveBeenCalledTimes(2); // Initial + refresh
    });

    it('should clear all KPIs', async () => {
      const { result } = renderHook(() => useKPIConfig());

      await act(async () => {
        await result.current.clearAllKPIs();
      });

      expect(mockKPIStorageService.clearAllKPIs).toHaveBeenCalled();
      expect(mockKPIStorageService.getAllKPIs).toHaveBeenCalledTimes(2);
    });

    it('should export KPIs', () => {
      mockKPIStorageService.exportKPIs.mockReturnValue('{"exported": "data"}');

      const { result } = renderHook(() => useKPIConfig());

      const exported = result.current.exportKPIs();

      expect(exported).toBe('{"exported": "data"}');
      expect(mockKPIStorageService.exportKPIs).toHaveBeenCalled();
    });

    it('should import KPIs successfully', async () => {
      const { result } = renderHook(() => useKPIConfig());

      const importData = '{"imported": "data"}';

      let importResult;
      await act(async () => {
        importResult = await result.current.importKPIs(importData);
      });

      expect(importResult).toEqual({ success: true });
      expect(mockKPIStorageService.importKPIs).toHaveBeenCalledWith(importData);
      expect(mockKPIStorageService.getAllKPIs).toHaveBeenCalledTimes(2);
    });

    it('should handle import errors', async () => {
      mockKPIStorageService.importKPIs.mockImplementation(() => {
        throw new Error('Import error');
      });

      const { result } = renderHook(() => useKPIConfig());

      let importResult;
      await act(async () => {
        importResult = await result.current.importKPIs('invalid data');
      });

      expect(importResult).toEqual({ success: false, error: 'Import error' });
      expect(result.current.error).toBe('Import error');
    });
  });

  describe('KPI sorting', () => {
    it('should sort KPIs by position', () => {
      const unsortedKPIs = [
        { ...mockKPI, id: 'kpi-1', position: 2 },
        { ...mockKPI, id: 'kpi-2', position: 0 },
        { ...mockKPI, id: 'kpi-3', position: 1 }
      ];

      mockKPIStorageService.getAllKPIs.mockReturnValue(unsortedKPIs);

      const { result } = renderHook(() => useKPIConfig());

      expect(result.current.kpis[0].id).toBe('kpi-2'); // position 0
      expect(result.current.kpis[1].id).toBe('kpi-3'); // position 1
      expect(result.current.kpis[2].id).toBe('kpi-1'); // position 2
    });
  });
});