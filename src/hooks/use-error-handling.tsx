import { useState, useCallback } from 'react';
import { APIError } from '@/lib/types';

export interface ErrorState {
  error: APIError | Error | null;
  hasError: boolean;
  isRetrying: boolean;
}

export interface ErrorHandlingOptions {
  onError?: (error: APIError | Error) => void;
  onRetry?: () => void;
  maxRetries?: number;
  retryDelay?: number;
}

export const useErrorHandling = (options: ErrorHandlingOptions = {}) => {
  const { onError, onRetry, maxRetries = 3, retryDelay = 1000 } = options;
  
  const [errorState, setErrorState] = useState<ErrorState>({
    error: null,
    hasError: false,
    isRetrying: false
  });
  
  const [retryCount, setRetryCount] = useState(0);

  const setError = useCallback((error: APIError | Error | null) => {
    setErrorState({
      error,
      hasError: !!error,
      isRetrying: false
    });
    
    if (error && onError) {
      onError(error);
    }
  }, [onError]);

  const clearError = useCallback(() => {
    setErrorState({
      error: null,
      hasError: false,
      isRetrying: false
    });
    setRetryCount(0);
  }, []);

  const retry = useCallback(async (operation: () => Promise<void>) => {
    if (retryCount >= maxRetries) {
      return;
    }

    setErrorState(prev => ({ ...prev, isRetrying: true }));
    setRetryCount(prev => prev + 1);
    
    if (onRetry) {
      onRetry();
    }

    try {
      await new Promise(resolve => setTimeout(resolve, retryDelay));
      await operation();
      clearError();
    } catch (error) {
      setError(error as APIError | Error);
    }
  }, [retryCount, maxRetries, retryDelay, onRetry, clearError, setError]);

  const canRetry = retryCount < maxRetries;

  return {
    ...errorState,
    setError,
    clearError,
    retry,
    canRetry,
    retryCount
  };
};

// Hook for handling loading states with error handling
export const useAsyncOperation = <T,>(
  operation: () => Promise<T>,
  dependencies: any[] = []
) => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  
  const errorHandling = useErrorHandling({
    onError: (error) => {
      console.error('Async operation failed:', error);
    }
  });

  const execute = useCallback(async () => {
    setLoading(true);
    errorHandling.clearError();
    
    try {
      const result = await operation();
      setData(result);
    } catch (error) {
      errorHandling.setError(error as APIError | Error);
    } finally {
      setLoading(false);
    }
  }, [operation, errorHandling]);

  const refetch = useCallback(() => {
    return execute();
  }, [execute]);

  const retryOperation = useCallback(() => {
    return errorHandling.retry(execute);
  }, [errorHandling, execute]);

  return {
    data,
    loading: loading || errorHandling.isRetrying,
    error: errorHandling.error,
    hasError: errorHandling.hasError,
    execute,
    refetch,
    retry: retryOperation,
    canRetry: errorHandling.canRetry,
    retryCount: errorHandling.retryCount
  };
};