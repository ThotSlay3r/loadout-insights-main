// Core data models
export * from './loadout';
export * from './invoice';
export * from './analytics';
export * from './kpi';

// Common API types
export interface APIError {
  code: string;
  message: string;
  details?: any;
  timestamp: Date;
}

export interface APIResponse<T> {
  data: T;
  success: boolean;
  error?: APIError;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
  };
}

export interface LoadingState {
  isLoading: boolean;
  error?: APIError;
  lastUpdated?: Date;
}