import { describe, it, expect, vi, beforeEach } from 'vitest';
import { InvoiceAPI } from '../invoices';
import { InvoiceStatus } from '../../types';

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

describe('InvoiceAPI', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getInvoices', () => {
    it('should fetch invoices without parameters', async () => {
      const mockInvoices = [
        { id: '1', invoiceNumber: 'INV-001', status: InvoiceStatus.SENT },
        { id: '2', invoiceNumber: 'INV-002', status: InvoiceStatus.PAID },
      ];

      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: mockInvoices,
      });

      const result = await InvoiceAPI.getInvoices();

      expect(mockApiClient.get).toHaveBeenCalledWith('/invoices', {});
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockInvoices);
    });

    it('should fetch invoices with filters', async () => {
      const params = {
        status: InvoiceStatus.OVERDUE,
        loadoutId: 'loadout-1',
        amountRange: { min: 100, max: 1000 },
        dateRange: {
          start: new Date('2024-01-01'),
          end: new Date('2024-01-31'),
        },
        search: 'INV-001',
        page: 1,
        limit: 10,
        sortBy: 'totalAmount' as const,
        sortOrder: 'desc' as const,
      };

      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: [],
      });

      await InvoiceAPI.getInvoices(params);

      expect(mockApiClient.get).toHaveBeenCalledWith('/invoices', {
        status: InvoiceStatus.OVERDUE,
        loadoutId: 'loadout-1',
        minAmount: 100,
        maxAmount: 1000,
        startDate: '2024-01-01T00:00:00.000Z',
        endDate: '2024-01-31T00:00:00.000Z',
        search: 'INV-001',
        page: 1,
        limit: 10,
        sortBy: 'totalAmount',
        sortOrder: 'desc',
      });
    });
  });

  describe('getInvoice', () => {
    it('should fetch single invoice by ID', async () => {
      const mockInvoice = {
        id: 'inv-1',
        invoiceNumber: 'INV-001',
        status: InvoiceStatus.SENT,
        totalAmount: 150.00,
      };

      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: mockInvoice,
      });

      const result = await InvoiceAPI.getInvoice('inv-1');

      expect(mockApiClient.get).toHaveBeenCalledWith('/invoices/inv-1');
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockInvoice);
    });
  });

  describe('getInvoiceByLoadout', () => {
    it('should fetch invoice by loadout ID', async () => {
      const mockInvoice = {
        id: 'inv-1',
        loadoutId: 'loadout-1',
        invoiceNumber: 'INV-001',
      };

      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: mockInvoice,
      });

      const result = await InvoiceAPI.getInvoiceByLoadout('loadout-1');

      expect(mockApiClient.get).toHaveBeenCalledWith('/invoices/loadout/loadout-1');
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockInvoice);
    });
  });

  describe('createInvoice', () => {
    it('should create new invoice', async () => {
      const newInvoice = {
        invoiceNumber: 'INV-003',
        loadoutId: 'loadout-1',
        amount: 100.00,
        taxAmount: 8.00,
        totalAmount: 108.00,
        status: InvoiceStatus.DRAFT,
        dueDate: new Date(),
        items: [],
      };

      const createdInvoice = { id: 'inv-3', createdAt: new Date(), ...newInvoice };

      mockApiClient.post.mockResolvedValueOnce({
        success: true,
        data: createdInvoice,
      });

      const result = await InvoiceAPI.createInvoice(newInvoice);

      expect(mockApiClient.post).toHaveBeenCalledWith('/invoices', newInvoice);
      expect(result.success).toBe(true);
      expect(result.data).toEqual(createdInvoice);
    });
  });

  describe('updateInvoiceStatus', () => {
    it('should update invoice status', async () => {
      const updatedInvoice = {
        id: 'inv-1',
        status: InvoiceStatus.SENT,
      };

      mockApiClient.put.mockResolvedValueOnce({
        success: true,
        data: updatedInvoice,
      });

      const result = await InvoiceAPI.updateInvoiceStatus('inv-1', InvoiceStatus.SENT);

      expect(mockApiClient.put).toHaveBeenCalledWith('/invoices/inv-1/status', {
        status: InvoiceStatus.SENT,
      });
      expect(result.success).toBe(true);
      expect(result.data).toEqual(updatedInvoice);
    });
  });

  describe('markInvoicePaid', () => {
    it('should mark invoice as paid', async () => {
      const paidInvoice = {
        id: 'inv-1',
        status: InvoiceStatus.PAID,
        paidAt: expect.any(String),
      };

      mockApiClient.put.mockResolvedValueOnce({
        success: true,
        data: paidInvoice,
      });

      const result = await InvoiceAPI.markInvoicePaid('inv-1', 'credit_card');

      expect(mockApiClient.put).toHaveBeenCalledWith('/invoices/inv-1/pay', {
        paymentMethod: 'credit_card',
        paidAt: expect.any(String),
      });
      expect(result.success).toBe(true);
    });
  });

  describe('getInvoiceMetrics', () => {
    it('should fetch invoice metrics without date range', async () => {
      const mockMetrics = {
        totalInvoices: 100,
        totalAmount: 50000.00,
        paidAmount: 40000.00,
        pendingAmount: 8000.00,
        overdueAmount: 2000.00,
        averagePaymentTime: 14.5,
        paymentTrends: [],
      };

      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: mockMetrics,
      });

      const result = await InvoiceAPI.getInvoiceMetrics();

      expect(mockApiClient.get).toHaveBeenCalledWith('/invoices/analytics/metrics', {});
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockMetrics);
    });

    it('should fetch invoice metrics with date range', async () => {
      const dateRange = {
        start: new Date('2024-01-01'),
        end: new Date('2024-01-31'),
      };

      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: {},
      });

      await InvoiceAPI.getInvoiceMetrics(dateRange);

      expect(mockApiClient.get).toHaveBeenCalledWith('/invoices/analytics/metrics', {
        startDate: '2024-01-01T00:00:00.000Z',
        endDate: '2024-01-31T00:00:00.000Z',
      });
    });
  });

  describe('getOverdueInvoices', () => {
    it('should fetch overdue invoices', async () => {
      const overdueInvoices = [
        { id: 'inv-1', status: InvoiceStatus.OVERDUE, dueDate: new Date('2024-01-01') },
        { id: 'inv-2', status: InvoiceStatus.OVERDUE, dueDate: new Date('2024-01-15') },
      ];

      mockApiClient.get.mockResolvedValueOnce({
        success: true,
        data: overdueInvoices,
      });

      const result = await InvoiceAPI.getOverdueInvoices();

      expect(mockApiClient.get).toHaveBeenCalledWith('/invoices/overdue');
      expect(result.success).toBe(true);
      expect(result.data).toEqual(overdueInvoices);
    });
  });
});