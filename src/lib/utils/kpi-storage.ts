import { CustomKPIConfig } from '../types/kpi';

const STORAGE_KEY = 'loadout-dashboard-custom-kpis';

export class KPIStorageService {
  static saveKPI(config: CustomKPIConfig): void {
    try {
      const existingKPIs = this.getAllKPIs();
      const updatedKPIs = existingKPIs.filter(kpi => kpi.id !== config.id);
      updatedKPIs.push(config);
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedKPIs));
    } catch (error) {
      console.error('Failed to save KPI configuration:', error);
      throw new Error('Failed to save KPI configuration');
    }
  }

  static getAllKPIs(): CustomKPIConfig[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return [];
      
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed.map(this.deserializeKPI) : [];
    } catch (error) {
      console.error('Failed to load KPI configurations:', error);
      return [];
    }
  }

  static getKPIById(id: string): CustomKPIConfig | null {
    const kpis = this.getAllKPIs();
    return kpis.find(kpi => kpi.id === id) || null;
  }

  static deleteKPI(id: string): void {
    try {
      const existingKPIs = this.getAllKPIs();
      const filteredKPIs = existingKPIs.filter(kpi => kpi.id !== id);
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredKPIs));
    } catch (error) {
      console.error('Failed to delete KPI configuration:', error);
      throw new Error('Failed to delete KPI configuration');
    }
  }

  static updateKPIPosition(id: string, newPosition: number): void {
    try {
      const existingKPIs = this.getAllKPIs();
      const kpiIndex = existingKPIs.findIndex(kpi => kpi.id === id);
      
      if (kpiIndex === -1) {
        throw new Error('KPI not found');
      }

      existingKPIs[kpiIndex].position = newPosition;
      existingKPIs[kpiIndex].updatedAt = new Date();
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(existingKPIs));
    } catch (error) {
      console.error('Failed to update KPI position:', error);
      throw new Error('Failed to update KPI position');
    }
  }

  static clearAllKPIs(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Failed to clear KPI configurations:', error);
      throw new Error('Failed to clear KPI configurations');
    }
  }

  static exportKPIs(): string {
    const kpis = this.getAllKPIs();
    return JSON.stringify(kpis, null, 2);
  }

  static importKPIs(jsonData: string): void {
    try {
      const imported = JSON.parse(jsonData);
      if (!Array.isArray(imported)) {
        throw new Error('Invalid import format');
      }

      const validKPIs = imported.map(this.deserializeKPI).filter(Boolean);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(validKPIs));
    } catch (error) {
      console.error('Failed to import KPI configurations:', error);
      throw new Error('Failed to import KPI configurations');
    }
  }

  private static deserializeKPI(data: any): CustomKPIConfig {
    return {
      ...data,
      createdAt: new Date(data.createdAt),
      updatedAt: new Date(data.updatedAt)
    };
  }

  static getNextPosition(): number {
    const kpis = this.getAllKPIs();
    if (kpis.length === 0) return 0;
    
    const maxPosition = Math.max(...kpis.map(kpi => kpi.position));
    return maxPosition + 1;
  }

  static reorderKPIs(orderedIds: string[]): void {
    try {
      const existingKPIs = this.getAllKPIs();
      const reorderedKPIs = orderedIds.map((id, index) => {
        const kpi = existingKPIs.find(k => k.id === id);
        if (kpi) {
          return { ...kpi, position: index, updatedAt: new Date() };
        }
        return null;
      }).filter(Boolean) as CustomKPIConfig[];

      // Add any KPIs that weren't in the ordered list
      const remainingKPIs = existingKPIs.filter(kpi => !orderedIds.includes(kpi.id));
      const finalKPIs = [...reorderedKPIs, ...remainingKPIs];

      localStorage.setItem(STORAGE_KEY, JSON.stringify(finalKPIs));
    } catch (error) {
      console.error('Failed to reorder KPIs:', error);
      throw new Error('Failed to reorder KPIs');
    }
  }
}