import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { APIClient } from '../base';

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('APIClient', () => {
  let apiClient: APIClient;

  beforeEach(() => {
    apiClient = new APIClient('http://localhost:3001/api');
    mockFetch.mockClear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('GET requests', () => {
    it('should make successful GET request', async () => {
      const mockData = { id: 1, name: 'Test' };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockData),
      });

      const result = await apiClient.get('/test');

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3001/api/test',
        expect.objectContaining({
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        })
      );
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockData);
    });

    it('should handle GET request with query parameters', async () => {
      const mockData = { results: [] };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockData),
      });

      await apiClient.get('/test', { page: 1, limit: 10, search: 'query' });

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3001/api/test?page=1&limit=10&search=query',
        expect.any(Object)
      );
    });

    it('should filter out null and undefined parameters', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({}),
      });

      await apiClient.get('/test', { 
        page: 1, 
        limit: null, 
        search: undefined,
        filter: 'active'
      });

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3001/api/test?page=1&filter=active',
        expect.any(Object)
      );
    });
  });

  describe('POST requests', () => {
    it('should make successful POST request', async () => {
      const requestData = { name: 'New Item' };
      const responseData = { id: 1, ...requestData };
      
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(responseData),
      });

      const result = await apiClient.post('/test', requestData);

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3001/api/test',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestData),
        })
      );
      expect(result.success).toBe(true);
      expect(result.data).toEqual(responseData);
    });

    it('should handle POST request without body', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({}),
      });

      await apiClient.post('/test');

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3001/api/test',
        expect.objectContaining({
          method: 'POST',
          body: undefined,
        })
      );
    });
  });

  describe('Error handling', () => {
    it('should handle HTTP error responses', async () => {
      const errorResponse = {
        code: 'NOT_FOUND',
        message: 'Resource not found',
      };

      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
        json: () => Promise.resolve(errorResponse),
      });

      const result = await apiClient.get('/test');

      expect(result.success).toBe(false);
      expect(result.error).toEqual(
        expect.objectContaining({
          code: 'NOT_FOUND',
          message: 'Resource not found',
        })
      );
    });

    it('should handle network errors', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const result = await apiClient.get('/test');

      expect(result.success).toBe(false);
      expect(result.error).toEqual(
        expect.objectContaining({
          code: 'NETWORK_ERROR',
          message: 'Network request failed',
        })
      );
    });

    it('should handle JSON parse errors', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.reject(new Error('Invalid JSON')),
      });

      const result = await apiClient.get('/test');

      expect(result.success).toBe(false);
      expect(result.error).toEqual(
        expect.objectContaining({
          code: 'PARSE_ERROR',
          message: 'Failed to parse response data',
        })
      );
    });

    it('should handle HTTP errors without JSON response', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
        json: () => Promise.reject(new Error('No JSON')),
      });

      const result = await apiClient.get('/test');

      expect(result.success).toBe(false);
      expect(result.error).toEqual(
        expect.objectContaining({
          code: 'HTTP_500',
          message: 'Internal Server Error',
        })
      );
    });
  });

  describe('PUT and DELETE requests', () => {
    it('should make successful PUT request', async () => {
      const updateData = { name: 'Updated Item' };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(updateData),
      });

      const result = await apiClient.put('/test/1', updateData);

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3001/api/test/1',
        expect.objectContaining({
          method: 'PUT',
          body: JSON.stringify(updateData),
        })
      );
      expect(result.success).toBe(true);
    });

    it('should make successful DELETE request', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({}),
      });

      const result = await apiClient.delete('/test/1');

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3001/api/test/1',
        expect.objectContaining({
          method: 'DELETE',
        })
      );
      expect(result.success).toBe(true);
    });
  });
});