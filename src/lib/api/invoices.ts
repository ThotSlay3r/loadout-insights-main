import { apiClient } from './base';
import { MockAPI } from './mockApi';
import { Invoice, InvoiceStatus, APIResponse, TimeRange, InvoiceMetrics } from '../types';

export interface InvoiceFilters {
  status?: InvoiceStatus;
  loadoutId?: string;
  dateRange?: TimeRange;
  amountRange?: { min: number; max: number };
  search?: string;
}

export interface InvoiceListParams extends InvoiceFilters {
  page?: number;
  limit?: number;
  sortBy?: 'createdAt' | 'dueDate' | 'totalAmount' | 'invoiceNumber';
  sortOrder?: 'asc' | 'desc';
}

export class InvoiceAPI {
  /**
   * Fetch all invoices with optional filtering and pagination
   */
  static async getInvoices(params?: InvoiceListParams): Promise<APIResponse<Invoice[]>> {
    const queryParams: Record<string, any> = {};
    
    if (params) {
      if (params.status) queryParams.status = params.status;
      if (params.loadoutId) queryParams.loadoutId = params.loadoutId;
      if (params.search) queryParams.search = params.search;
      if (params.page) queryParams.page = params.page;
      if (params.limit) queryParams.limit = params.limit;
      if (params.sortBy) queryParams.sortBy = params.sortBy;
      if (params.sortOrder) queryParams.sortOrder = params.sortOrder;
      
      if (params.dateRange) {
        queryParams.startDate = params.dateRange.start.toISOString();
        queryParams.endDate = params.dateRange.end.toISOString();
      }
      
      if (params.amountRange) {
        queryParams.minAmount = params.amountRange.min;
        queryParams.maxAmount = params.amountRange.max;
      }
    }

    return apiClient.get<Invoice[]>('/invoices', queryParams);
  }

  /**
   * Fetch a single invoice by ID
   */
  static async getInvoice(id: string): Promise<APIResponse<Invoice>> {
    return apiClient.get<Invoice>(`/invoices/${id}`);
  }

  /**
   * Fetch invoice by loadout ID
   */
  static async getInvoiceByLoadout(loadoutId: string): Promise<APIResponse<Invoice>> {
    return apiClient.get<Invoice>(`/invoices/loadout/${loadoutId}`);
  }

  /**
   * Create a new invoice
   */
  static async createInvoice(invoice: Omit<Invoice, 'id' | 'createdAt'>): Promise<APIResponse<Invoice>> {
    return apiClient.post<Invoice>('/invoices', invoice);
  }

  /**
   * Update an existing invoice
   */
  static async updateInvoice(id: string, updates: Partial<Invoice>): Promise<APIResponse<Invoice>> {
    return apiClient.put<Invoice>(`/invoices/${id}`, updates);
  }

  /**
   * Update invoice status
   */
  static async updateInvoiceStatus(id: string, status: InvoiceStatus): Promise<APIResponse<Invoice>> {
    return apiClient.put<Invoice>(`/invoices/${id}/status`, { status });
  }

  /**
   * Mark invoice as paid
   */
  static async markInvoicePaid(id: string, paymentMethod: string): Promise<APIResponse<Invoice>> {
    return apiClient.put<Invoice>(`/invoices/${id}/pay`, { 
      paymentMethod,
      paidAt: new Date().toISOString()
    });
  }

  /**
   * Delete an invoice
   */
  static async deleteInvoice(id: string): Promise<APIResponse<void>> {
    return apiClient.delete<void>(`/invoices/${id}`);
  }

  /**
   * Get invoice metrics for analytics
   */
  static async getInvoiceMetrics(dateRange?: TimeRange): Promise<APIResponse<InvoiceMetrics>> {
    // Use mock API for development
    return MockAPI.getInvoiceMetrics(dateRange);
    
    // Real API implementation (commented out for development)
    /*
    const params: Record<string, any> = {};
    if (dateRange) {
      params.startDate = dateRange.start.toISOString();
      params.endDate = dateRange.end.toISOString();
    }
    
    return apiClient.get<InvoiceMetrics>('/invoices/analytics/metrics', params);
    */
  }

  /**
   * Get overdue invoices
   */
  static async getOverdueInvoices(): Promise<APIResponse<Invoice[]>> {
    // Use mock API for development
    return MockAPI.getOverdueInvoices();
    
    // Real API implementation (commented out for development)
    // return apiClient.get<Invoice[]>('/invoices/overdue');
  }
}