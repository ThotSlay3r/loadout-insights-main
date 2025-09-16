import { APIError, APIResponse } from '../types';

const API_BASE_URL = process.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

export class NetworkError extends Error {
  constructor(message: string = 'Network connection failed') {
    super(message);
    this.name = 'NetworkError';
  }
}

export class TimeoutError extends Error {
  constructor(message: string = 'Request timeout') {
    super(message);
    this.name = 'TimeoutError';
  }
}

export class APIClient {
  private baseURL: string;
  private timeout: number;

  constructor(baseURL: string = API_BASE_URL, timeout: number = 10000) {
    this.baseURL = baseURL;
    this.timeout = timeout;
  }

  private async fetchWithTimeout(url: string, options: RequestInit = {}): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error && error.name === 'AbortError') {
        throw new TimeoutError('Request timeout');
      }
      if (!navigator.onLine) {
        throw new NetworkError('No internet connection');
      }
      throw new NetworkError('Network request failed');
    }
  }

  private async handleResponse<T>(response: Response): Promise<APIResponse<T>> {
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const error: APIError = {
        code: errorData.code || `HTTP_${response.status}`,
        message: errorData.message || response.statusText || 'An error occurred',
        details: errorData.details,
        timestamp: new Date()
      };

      return {
        data: null as T,
        success: false,
        error
      };
    }

    try {
      const data = await response.json();
      return {
        data,
        success: true,
        meta: data.meta
      };
    } catch (parseError) {
      const error: APIError = {
        code: 'PARSE_ERROR',
        message: 'Failed to parse response data',
        details: parseError,
        timestamp: new Date()
      };

      return {
        data: null as T,
        success: false,
        error
      };
    }
  }

  async get<T>(endpoint: string, params?: Record<string, any>): Promise<APIResponse<T>> {
    try {
      const url = new URL(`${this.baseURL}${endpoint}`);
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            url.searchParams.append(key, String(value));
          }
        });
      }

      const response = await this.fetchWithTimeout(url.toString(), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      return this.handleResponse<T>(response);
    } catch (networkError) {
      const error: APIError = {
        code: networkError instanceof TimeoutError ? 'TIMEOUT_ERROR' : 'NETWORK_ERROR',
        message: networkError instanceof Error ? networkError.message : 'Network request failed',
        details: networkError,
        timestamp: new Date()
      };

      return {
        data: null as T,
        success: false,
        error
      };
    }
  }

  async post<T>(endpoint: string, data?: any): Promise<APIResponse<T>> {
    try {
      const response = await this.fetchWithTimeout(`${this.baseURL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: data ? JSON.stringify(data) : undefined,
      });

      return this.handleResponse<T>(response);
    } catch (networkError) {
      const error: APIError = {
        code: networkError instanceof TimeoutError ? 'TIMEOUT_ERROR' : 'NETWORK_ERROR',
        message: networkError instanceof Error ? networkError.message : 'Network request failed',
        details: networkError,
        timestamp: new Date()
      };

      return {
        data: null as T,
        success: false,
        error
      };
    }
  }

  async put<T>(endpoint: string, data?: any): Promise<APIResponse<T>> {
    try {
      const response = await this.fetchWithTimeout(`${this.baseURL}${endpoint}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: data ? JSON.stringify(data) : undefined,
      });

      return this.handleResponse<T>(response);
    } catch (networkError) {
      const error: APIError = {
        code: networkError instanceof TimeoutError ? 'TIMEOUT_ERROR' : 'NETWORK_ERROR',
        message: networkError instanceof Error ? networkError.message : 'Network request failed',
        details: networkError,
        timestamp: new Date()
      };

      return {
        data: null as T,
        success: false,
        error
      };
    }
  }

  async delete<T>(endpoint: string): Promise<APIResponse<T>> {
    try {
      const response = await this.fetchWithTimeout(`${this.baseURL}${endpoint}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      return this.handleResponse<T>(response);
    } catch (networkError) {
      const error: APIError = {
        code: networkError instanceof TimeoutError ? 'TIMEOUT_ERROR' : 'NETWORK_ERROR',
        message: networkError instanceof Error ? networkError.message : 'Network request failed',
        details: networkError,
        timestamp: new Date()
      };

      return {
        data: null as T,
        success: false,
        error
      };
    }
  }
}

export const apiClient = new APIClient();