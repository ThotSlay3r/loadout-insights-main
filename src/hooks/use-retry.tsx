import { useState, useCallback } from 'react';

export interface RetryConfig {
  maxAttempts?: number;
  delay?: number;
  backoff?: 'linear' | 'exponential';
  onRetry?: (attempt: number) => void;
  onMaxAttemptsReached?: () => void;
}

export interface RetryState {
  isRetrying: boolean;
  attempts: number;
  canRetry: boolean;
  error: Error | null;
}

export const useRetry = (config: RetryConfig = {}) => {
  const {
    maxAttempts = 3,
    delay = 1000,
    backoff = 'exponential',
    onRetry,
    onMaxAttemptsReached
  } = config;

  const [state, setState] = useState<RetryState>({
    isRetrying: false,
    attempts: 0,
    canRetry: true,
    error: null
  });

  const calculateDelay = useCallback((attempt: number) => {
    if (backoff === 'exponential') {
      return delay * Math.pow(2, attempt - 1);
    }
    return delay * attempt;
  }, [delay, backoff]);

  const executeWithRetry = useCallback(async (
    operation: () => Promise<any>
  ) => {
    let lastError: Error;
    
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        setState(prev => ({ 
          ...prev, 
          isRetrying: attempt > 1, 
          attempts: attempt,
          error: null 
        }));

        const result = await operation();
        
        setState(prev => ({ 
          ...prev, 
          isRetrying: false, 
          attempts: 0,
          canRetry: true,
          error: null 
        }));
        
        return result;
      } catch (error) {
        lastError = error as Error;
        
        setState(prev => ({ 
          ...prev, 
          error: lastError,
          attempts: attempt 
        }));

        if (attempt < maxAttempts) {
          onRetry?.(attempt);
          const retryDelay = calculateDelay(attempt);
          await new Promise(resolve => setTimeout(resolve, retryDelay));
        } else {
          setState(prev => ({ 
            ...prev, 
            isRetrying: false,
            canRetry: false 
          }));
          onMaxAttemptsReached?.();
        }
      }
    }

    throw lastError!;
  }, [maxAttempts, calculateDelay, onRetry, onMaxAttemptsReached]);

  const reset = useCallback(() => {
    setState({
      isRetrying: false,
      attempts: 0,
      canRetry: true,
      error: null
    });
  }, []);

  const retry = useCallback(async (operation: () => Promise<any>) => {
    reset();
    return executeWithRetry(operation);
  }, [reset, executeWithRetry]);

  return {
    ...state,
    executeWithRetry,
    retry,
    reset
  };
};

// Hook for API calls with automatic retry
export const useApiWithRetry = (
  apiCall: () => Promise<any>,
  config: RetryConfig & { 
    enabled?: boolean;
    dependencies?: any[];
  } = {}
) => {
  const { enabled = true, dependencies = [], ...retryConfig } = config;
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  
  const retry = useRetry({
    ...retryConfig,
    onRetry: (attempt) => {
      console.log(`Retrying API call, attempt ${attempt}`);
      retryConfig.onRetry?.(attempt);
    }
  });

  const execute = useCallback(async () => {
    if (!enabled) return;
    
    setLoading(true);
    try {
      const result = await retry.executeWithRetry(apiCall);
      setData(result);
    } catch (error) {
      console.error('API call failed after all retries:', error);
    } finally {
      setLoading(false);
    }
  }, [enabled, apiCall, retry.executeWithRetry]);

  const refetch = useCallback(() => {
    retry.reset();
    return execute();
  }, [execute, retry.reset]);

  return {
    data,
    loading: loading || retry.isRetrying,
    error: retry.error,
    refetch,
    retry: refetch,
    canRetry: retry.canRetry,
    attempts: retry.attempts
  };
};