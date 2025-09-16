import { renderHook, act } from '@testing-library/react';
import { vi } from 'vitest';
import { useErrorHandling, useAsyncOperation } from '../use-error-handling';
import { APIError } from '@/lib/types';

// Mock setTimeout
vi.useFakeTimers();

describe('useErrorHandling', () => {
  beforeEach(() => {
    vi.clearAllTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    vi.useFakeTimers();
  });

  it('initializes with no error state', () => {
    const { result } = renderHook(() => useErrorHandling());

    expect(result.current.error).toBeNull();
    expect(result.current.hasError).toBe(false);
    expect(result.current.isRetrying).toBe(false);
    expect(result.current.canRetry).toBe(true);
    expect(result.current.retryCount).toBe(0);
  });

  it('sets error correctly', () => {
    const { result } = renderHook(() => useErrorHandling());
    const testError = new Error('Test error');

    act(() => {
      result.current.setError(testError);
    });

    expect(result.current.error).toBe(testError);
    expect(result.current.hasError).toBe(true);
    expect(result.current.isRetrying).toBe(false);
  });

  it('clears error correctly', () => {
    const { result } = renderHook(() => useErrorHandling());
    const testError = new Error('Test error');

    act(() => {
      result.current.setError(testError);
    });

    expect(result.current.hasError).toBe(true);

    act(() => {
      result.current.clearError();
    });

    expect(result.current.error).toBeNull();
    expect(result.current.hasError).toBe(false);
    expect(result.current.retryCount).toBe(0);
  });

  it('calls onError callback when error is set', () => {
    const onError = vi.fn();
    const { result } = renderHook(() => useErrorHandling({ onError }));
    const testError = new Error('Test error');

    act(() => {
      result.current.setError(testError);
    });

    expect(onError).toHaveBeenCalledWith(testError);
  });

  it('retries operation successfully', async () => {
    const onRetry = vi.fn();
    const { result } = renderHook(() => 
      useErrorHandling({ onRetry, retryDelay: 100 })
    );

    const mockOperation = vi.fn().mockResolvedValue('success');

    await act(async () => {
      await result.current.retry(mockOperation);
      vi.advanceTimersByTime(100);
    });

    expect(onRetry).toHaveBeenCalled();
    expect(mockOperation).toHaveBeenCalled();
    expect(result.current.retryCount).toBe(1);
  });

  it('handles retry failure', async () => {
    const { result } = renderHook(() => 
      useErrorHandling({ maxRetries: 2, retryDelay: 100 })
    );

    const mockOperation = vi.fn().mockRejectedValue(new Error('Retry failed'));

    await act(async () => {
      await result.current.retry(mockOperation);
      vi.advanceTimersByTime(100);
    });

    expect(result.current.hasError).toBe(true);
    expect(result.current.error?.message).toBe('Retry failed');
    expect(result.current.retryCount).toBe(1);
  });

  it('prevents retry when max attempts reached', async () => {
    const { result } = renderHook(() => 
      useErrorHandling({ maxRetries: 1 })
    );

    const mockOperation = vi.fn();

    // First retry
    await act(async () => {
      await result.current.retry(mockOperation);
    });

    expect(result.current.retryCount).toBe(1);
    expect(result.current.canRetry).toBe(false);

    // Second retry should not execute
    await act(async () => {
      await result.current.retry(mockOperation);
    });

    expect(mockOperation).toHaveBeenCalledTimes(1);
  });
});

describe('useAsyncOperation', () => {
  beforeEach(() => {
    vi.clearAllTimers();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    vi.useFakeTimers();
    vi.restoreAllMocks();
  });

  it('executes operation successfully', async () => {
    const mockOperation = vi.fn().mockResolvedValue('test data');
    const { result } = renderHook(() => useAsyncOperation(mockOperation));

    await act(async () => {
      await result.current.execute();
    });

    expect(result.current.data).toBe('test data');
    expect(result.current.loading).toBe(false);
    expect(result.current.hasError).toBe(false);
  });

  it('handles operation failure', async () => {
    const mockOperation = vi.fn().mockRejectedValue(new Error('Operation failed'));
    const { result } = renderHook(() => useAsyncOperation(mockOperation));

    await act(async () => {
      await result.current.execute();
    });

    expect(result.current.data).toBeNull();
    expect(result.current.loading).toBe(false);
    expect(result.current.hasError).toBe(true);
    expect(result.current.error?.message).toBe('Operation failed');
  });

  it('sets loading state during execution', async () => {
    let resolveOperation: (value: string) => void;
    const mockOperation = vi.fn(() => 
      new Promise<string>((resolve) => {
        resolveOperation = resolve;
      })
    );

    const { result } = renderHook(() => useAsyncOperation(mockOperation));

    act(() => {
      result.current.execute();
    });

    expect(result.current.loading).toBe(true);

    await act(async () => {
      resolveOperation!('test data');
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.data).toBe('test data');
  });

  it('provides refetch functionality', async () => {
    const mockOperation = vi.fn().mockResolvedValue('test data');
    const { result } = renderHook(() => useAsyncOperation(mockOperation));

    await act(async () => {
      await result.current.refetch();
    });

    expect(mockOperation).toHaveBeenCalledTimes(1);
    expect(result.current.data).toBe('test data');
  });

  it('provides retry functionality', async () => {
    const mockOperation = vi.fn()
      .mockRejectedValueOnce(new Error('First failure'))
      .mockResolvedValue('success');

    const { result } = renderHook(() => useAsyncOperation(mockOperation));

    // First execution fails
    await act(async () => {
      await result.current.execute();
    });

    expect(result.current.hasError).toBe(true);

    // Retry succeeds
    await act(async () => {
      await result.current.retry();
      vi.advanceTimersByTime(1000); // Default retry delay
    });

    expect(result.current.data).toBe('success');
    expect(result.current.hasError).toBe(false);
  });
});