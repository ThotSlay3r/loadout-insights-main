import { describe, it, expect, vi, beforeEach } from 'vitest';
import { LoadoutAPI } from '../loadouts';
import { LoadoutStatus } from '../../types';

// Mock the apiClient
vi.mock('../base', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

// Import the mocked apiClient
import { apiClient } from '../base';
const mockApiClient = vi.mocked(apiClient);

describe('LoadoutAPI', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getLoadouts', () => {
    it('should fetch loadouts without parameters', async () => {
      const mockLoadouts = [
        { id: '1', loadoutNumber: 'LO-001', status: LoadoutStatus.CREATED },
        { id: '2', loadoutNumber: 'LO-002', status: LoadoutStatus.DELIVERED },
      ];

      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: mockLoadouts,
      });

      const result = await LoadoutAPI.getLoadouts();

      expect(mockApiClient.get).toHaveBeenCalledWith('/loadouts', {});
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockLoadouts);
    });

    it('should fetch loadouts with filters and pagination', async () => {
      const params = {
        status: LoadoutStatus.DELIVERED,
        customerId: 'cust-1',
        page: 2,
        limit: 20,
        sortBy: 'createdAt' as const,
        sortOrder: 'desc' as const,
        dateRange: {
          start: new Date('2024-01-01'),
          end: new Date('2024-01-31'),
        },
      };

      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: [],
      });

      await LoadoutAPI.getLoadouts(params);

      expect(mockApiClient.get).toHaveBeenCalledWith('/loadouts', {
        status: LoadoutStatus.DELIVERED,
        customerId: 'cust-1',
        page: 2,
        limit: 20,
        sortBy: 'createdAt',
        sortOrder: 'desc',
        startDate: '2024-01-01T00:00:00.000Z',
        endDate: '2024-01-31T00:00:00.000Z',
      });
    });

    it('should handle search parameter', async () => {
      const params = {
        search: 'test query',
      };

      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: [],
      });

      await LoadoutAPI.getLoadouts(params);

      expect(mockApiClient.get).toHaveBeenCalledWith('/loadouts', {
        search: 'test query',
      });
    });
  });

  describe('getLoadout', () => {
    it('should fetch single loadout by ID', async () => {
      const mockLoadout = {
        id: 'loadout-1',
        loadoutNumber: 'LO-001',
        status: LoadoutStatus.CREATED,
      };

      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: mockLoadout,
      });

      const result = await LoadoutAPI.getLoadout('loadout-1');

      expect(mockApiClient.get).toHaveBeenCalledWith('/loadouts/loadout-1');
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockLoadout);
    });
  });

  describe('createLoadout', () => {
    it('should create new loadout', async () => {
      const newLoadout = {
        loadoutNumber: 'LO-003',
        status: LoadoutStatus.CREATED,
        estimatedDeliveryAt: new Date(),
        customer: { id: 'cust-1', name: 'Test Customer', email: 'test@example.com', address: '123 Test St' },
        items: [],
        invoiceId: 'inv-1',
        delivery: { id: 'del-1', address: '123 Test St', scheduledAt: new Date() },
        salesperson: { id: 'sales-1', name: 'John Doe', email: 'john@example.com' },
      };

      const createdLoadout = { id: 'loadout-3', createdAt: new Date(), ...newLoadout };

      mockApiClient.post.mockResolvedValueOnce({
        success: true,
        data: createdLoadout,
      });

      const result = await LoadoutAPI.createLoadout(newLoadout);

      expect(mockApiClient.post).toHaveBeenCalledWith('/loadouts', newLoadout);
      expect(result.success).toBe(true);
      expect(result.data).toEqual(createdLoadout);
    });
  });

  describe('updateLoadout', () => {
    it('should update existing loadout', async () => {
      const updates = {
        status: LoadoutStatus.IN_PROGRESS,
      };

      const updatedLoadout = {
        id: 'loadout-1',
        status: LoadoutStatus.IN_PROGRESS,
      };

      mockApiClient.put.mockResolvedValueOnce({
        success: true,
        data: updatedLoadout,
      });

      const result = await LoadoutAPI.updateLoadout('loadout-1', updates);

      expect(mockApiClient.put).toHaveBeenCalledWith('/loadouts/loadout-1', updates);
      expect(result.success).toBe(true);
      expect(result.data).toEqual(updatedLoadout);
    });
  });

  describe('updateLoadoutStatus', () => {
    it('should update loadout status', async () => {
      const updatedLoadout = {
        id: 'loadout-1',
        status: LoadoutStatus.DELIVERED,
      };

      mockApiClient.put.mockResolvedValueOnce({
        success: true,
        data: updatedLoadout,
      });

      const result = await LoadoutAPI.updateLoadoutStatus('loadout-1', LoadoutStatus.DELIVERED);

      expect(mockApiClient.put).toHaveBeenCalledWith('/loadouts/loadout-1/status', {
        status: LoadoutStatus.DELIVERED,
      });
      expect(result.success).toBe(true);
      expect(result.data).toEqual(updatedLoadout);
    });
  });

  describe('deleteLoadout', () => {
    it('should delete loadout', async () => {
      mockApiClient.delete.mockResolvedValueOnce({
        success: true,
        data: undefined,
      });

      const result = await LoadoutAPI.deleteLoadout('loadout-1');

      expect(mockApiClient.delete).toHaveBeenCalledWith('/loadouts/loadout-1');
      expect(result.success).toBe(true);
    });
  });

  describe('getLoadoutsByStatus', () => {
    it('should fetch loadouts by status without date range', async () => {
      const statusData = {
        [LoadoutStatus.CREATED]: 10,
        [LoadoutStatus.IN_PROGRESS]: 5,
        [LoadoutStatus.DELIVERED]: 25,
        [LoadoutStatus.CANCELLED]: 2,
      };

      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: statusData,
      });

      const result = await LoadoutAPI.getLoadoutsByStatus();

      expect(mockApiClient.get).toHaveBeenCalledWith('/loadouts/analytics/by-status', {});
      expect(result.success).toBe(true);
      expect(result.data).toEqual(statusData);
    });

    it('should fetch loadouts by status with date range', async () => {
      const dateRange = {
        start: new Date('2024-01-01'),
        end: new Date('2024-01-31'),
      };

      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: {},
      });

      await LoadoutAPI.getLoadoutsByStatus(dateRange);

      expect(mockApiClient.get).toHaveBeenCalledWith('/loadouts/analytics/by-status', {
        startDate: '2024-01-01T00:00:00.000Z',
        endDate: '2024-01-31T00:00:00.000Z',
      });
    });
  });
});