import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { KPIStorageService } from '../kpi-storage';
import { CustomKPIConfig } from '../../types/kpi';

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

describe('KPIStorageService', () => {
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

  const mockKPI2: CustomKPIConfig = {
    id: 'test-kpi-2',
    title: 'Test KPI 2',
    dataSource: 'invoices',
    calculation: {
      type: 'sum',
      field: 'amount'
    },
    displayFormat: {
      type: 'currency',
      decimals: 2,
      showTrend: false
    },
    color: '#ff6b6b',
    icon: 'DollarSign',
    position: 1,
    createdAt: new Date('2024-01-02'),
    updatedAt: new Date('2024-01-02')
  };

  beforeEach(() => {
    vi.clearAllMocks();
    // Reset all localStorage mocks to default behavior
    localStorageMock.getItem.mockReturnValue(null);
    localStorageMock.setItem.mockImplementation(() => {});
    localStorageMock.removeItem.mockImplementation(() => {});
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('saveKPI', () => {
    it('should save a new KPI to localStorage', () => {
      localStorageMock.getItem.mockReturnValue(null);
      
      KPIStorageService.saveKPI(mockKPI);
      
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'loadout-dashboard-custom-kpis',
        JSON.stringify([mockKPI])
      );
    });

    it('should update existing KPI', () => {
      localStorageMock.getItem.mockReturnValue(JSON.stringify([mockKPI]));
      
      const updatedKPI = { ...mockKPI, title: 'Updated KPI' };
      KPIStorageService.saveKPI(updatedKPI);
      
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'loadout-dashboard-custom-kpis',
        JSON.stringify([updatedKPI])
      );
    });

    it('should add KPI to existing list', () => {
      localStorageMock.getItem.mockReturnValue(JSON.stringify([mockKPI]));
      
      KPIStorageService.saveKPI(mockKPI2);
      
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'loadout-dashboard-custom-kpis',
        JSON.stringify([mockKPI, mockKPI2])
      );
    });

    it('should handle localStorage errors', () => {
      localStorageMock.getItem.mockReturnValue(JSON.stringify([mockKPI]));
      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('Storage error');
      });
      
      expect(() => KPIStorageService.saveKPI(mockKPI)).toThrow('Failed to save KPI configuration');
    });
  });

  describe('getAllKPIs', () => {
    it('should return empty array when no KPIs stored', () => {
      localStorageMock.getItem.mockReturnValue(null);
      
      const result = KPIStorageService.getAllKPIs();
      
      expect(result).toEqual([]);
    });

    it('should return stored KPIs', () => {
      const storedKPIs = [mockKPI, mockKPI2];
      localStorageMock.getItem.mockReturnValue(JSON.stringify(storedKPIs));
      
      const result = KPIStorageService.getAllKPIs();
      
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('test-kpi-1');
      expect(result[1].id).toBe('test-kpi-2');
    });

    it('should handle invalid JSON gracefully', () => {
      localStorageMock.getItem.mockReturnValue('invalid json');
      
      const result = KPIStorageService.getAllKPIs();
      
      expect(result).toEqual([]);
    });

    it('should handle non-array data gracefully', () => {
      localStorageMock.getItem.mockReturnValue(JSON.stringify({ not: 'array' }));
      
      const result = KPIStorageService.getAllKPIs();
      
      expect(result).toEqual([]);
    });

    it('should deserialize dates correctly', () => {
      localStorageMock.getItem.mockReturnValue(JSON.stringify([mockKPI]));
      
      const result = KPIStorageService.getAllKPIs();
      
      expect(result[0].createdAt).toBeInstanceOf(Date);
      expect(result[0].updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('getKPIById', () => {
    it('should return KPI by ID', () => {
      localStorageMock.getItem.mockReturnValue(JSON.stringify([mockKPI, mockKPI2]));
      
      const result = KPIStorageService.getKPIById('test-kpi-2');
      
      expect(result).not.toBeNull();
      expect(result?.id).toBe('test-kpi-2');
      expect(result?.title).toBe('Test KPI 2');
    });

    it('should return null for non-existent ID', () => {
      localStorageMock.getItem.mockReturnValue(JSON.stringify([mockKPI]));
      
      const result = KPIStorageService.getKPIById('non-existent');
      
      expect(result).toBeNull();
    });
  });

  describe('deleteKPI', () => {
    it('should delete KPI by ID', () => {
      localStorageMock.getItem.mockReturnValue(JSON.stringify([mockKPI, mockKPI2]));
      
      KPIStorageService.deleteKPI('test-kpi-1');
      
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'loadout-dashboard-custom-kpis',
        JSON.stringify([mockKPI2])
      );
    });

    it('should handle deletion of non-existent KPI', () => {
      localStorageMock.getItem.mockReturnValue(JSON.stringify([mockKPI]));
      
      KPIStorageService.deleteKPI('non-existent');
      
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'loadout-dashboard-custom-kpis',
        JSON.stringify([mockKPI])
      );
    });

    it('should handle localStorage errors', () => {
      localStorageMock.getItem.mockReturnValue(JSON.stringify([mockKPI]));
      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('Storage error');
      });
      
      expect(() => KPIStorageService.deleteKPI('test-kpi-1')).toThrow('Failed to delete KPI configuration');
    });
  });

  describe('updateKPIPosition', () => {
    it('should update KPI position', () => {
      localStorageMock.getItem.mockReturnValue(JSON.stringify([mockKPI]));
      
      KPIStorageService.updateKPIPosition('test-kpi-1', 5);
      
      const expectedKPI = { ...mockKPI, position: 5 };
      // updatedAt will be different, so we check the call was made
      expect(localStorageMock.setItem).toHaveBeenCalled();
      
      const savedData = JSON.parse(localStorageMock.setItem.mock.calls[0][1]);
      expect(savedData[0].position).toBe(5);
      expect(savedData[0].id).toBe('test-kpi-1');
    });

    it('should throw error for non-existent KPI', () => {
      localStorageMock.getItem.mockReturnValue(JSON.stringify([mockKPI]));
      
      expect(() => KPIStorageService.updateKPIPosition('non-existent', 5))
        .toThrow('Failed to update KPI position');
    });
  });

  describe('clearAllKPIs', () => {
    it('should clear all KPIs', () => {
      KPIStorageService.clearAllKPIs();
      
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('loadout-dashboard-custom-kpis');
    });

    it('should handle localStorage errors', () => {
      localStorageMock.removeItem.mockImplementation(() => {
        throw new Error('Storage error');
      });
      
      expect(() => KPIStorageService.clearAllKPIs()).toThrow('Failed to clear KPI configurations');
    });
  });

  describe('exportKPIs', () => {
    it('should export KPIs as JSON string', () => {
      localStorageMock.getItem.mockReturnValue(JSON.stringify([mockKPI, mockKPI2]));
      
      const result = KPIStorageService.exportKPIs();
      
      expect(result).toBe(JSON.stringify([mockKPI, mockKPI2], null, 2));
    });
  });

  describe('importKPIs', () => {
    it('should import valid KPI JSON', () => {
      const importData = JSON.stringify([mockKPI, mockKPI2]);
      
      KPIStorageService.importKPIs(importData);
      
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'loadout-dashboard-custom-kpis',
        JSON.stringify([mockKPI, mockKPI2])
      );
    });

    it('should throw error for invalid JSON', () => {
      expect(() => KPIStorageService.importKPIs('invalid json'))
        .toThrow('Failed to import KPI configurations');
    });

    it('should throw error for non-array data', () => {
      expect(() => KPIStorageService.importKPIs(JSON.stringify({ not: 'array' })))
        .toThrow('Failed to import KPI configurations');
    });
  });

  describe('getNextPosition', () => {
    it('should return 0 for empty KPI list', () => {
      localStorageMock.getItem.mockReturnValue(null);
      
      const result = KPIStorageService.getNextPosition();
      
      expect(result).toBe(0);
    });

    it('should return next position after highest', () => {
      const kpisWithPositions = [
        { ...mockKPI, position: 2 },
        { ...mockKPI2, position: 5 }
      ];
      localStorageMock.getItem.mockReturnValue(JSON.stringify(kpisWithPositions));
      
      const result = KPIStorageService.getNextPosition();
      
      expect(result).toBe(6);
    });
  });

  describe('reorderKPIs', () => {
    it('should reorder KPIs according to provided order', () => {
      localStorageMock.getItem.mockReturnValue(JSON.stringify([mockKPI, mockKPI2]));
      
      KPIStorageService.reorderKPIs(['test-kpi-2', 'test-kpi-1']);
      
      expect(localStorageMock.setItem).toHaveBeenCalled();
      
      const savedData = JSON.parse(localStorageMock.setItem.mock.calls[0][1]);
      expect(savedData[0].id).toBe('test-kpi-2');
      expect(savedData[0].position).toBe(0);
      expect(savedData[1].id).toBe('test-kpi-1');
      expect(savedData[1].position).toBe(1);
    });

    it('should handle partial reordering', () => {
      localStorageMock.getItem.mockReturnValue(JSON.stringify([mockKPI, mockKPI2]));
      
      KPIStorageService.reorderKPIs(['test-kpi-2']);
      
      expect(localStorageMock.setItem).toHaveBeenCalled();
      
      const savedData = JSON.parse(localStorageMock.setItem.mock.calls[0][1]);
      expect(savedData).toHaveLength(2); // Both KPIs should still be there
      expect(savedData[0].id).toBe('test-kpi-2');
      expect(savedData[0].position).toBe(0);
    });

    it('should handle localStorage errors', () => {
      localStorageMock.getItem.mockReturnValue(JSON.stringify([mockKPI]));
      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('Storage error');
      });
      
      expect(() => KPIStorageService.reorderKPIs(['test-kpi-1']))
        .toThrow('Failed to reorder KPIs');
    });
  });
});