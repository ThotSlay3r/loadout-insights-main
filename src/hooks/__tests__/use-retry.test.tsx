import { renderHook, act } from '@testing-library/react';
import { vi } from 'vitest';
import { useRetry, useApiWithRetry } from '../use-retry';

// Mock setTimeout and clearTimeout
vi.useFakeTimers();

describe('useRetry', () => {
  beforeEach(() => {
    vi.clearAllTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    vi.useFakeTimers();
  });

  it('executes operation successfully on first attempt', async () => {
    const { result } = renderHook(() => useRetry());
    const mockOperation = vi.fn().mockResolvedValue('success');

    let operationResult: string;
    await act(async () => {
      operationResult = await result.current.executeWithRetry(mockOperation);
    });

    expect(operationResult!).toBe('success');
    expect(mockOperation).toHaveBeenCalledTimes(1);
    expect(result.current.attempts).toBe(0);
    expect(result.current.error).toBeNull();
  });

  it('retries operation on failure', async () => {
    const { result } = renderHook(() => useRetry({ maxAttempts: 3, delay: 100 }));
    const mockOperation = vi.fn()
      .mockRejectedValueOnce(new Error('Attempt 1 failed'))
      .mockRejectedValueOnce(new Error('Attempt 2 failed'))
      .mockResolvedValue('success');

    const executePromise = act(async () => {
      return result.current.executeWithRetry(mockOperation);
    });

    // Fast-forward through delays
    await act(async () => {
      vi.advanceTimersByTime(100);
    });
    
    await act(async () => {
      vi.advanceTimersByTime(100);
    });

    const operationResult = await executePromise;

    expect(operationResult).toBe('success');
    expect(mockOperation).toHaveBeenCalledTimes(3);
  });

  it('fails after max attempts', async () => {
    const onMaxAttemptsReached = vi.fn();
    const { result } = renderHook(() => 
      useRetry({ maxAttempts: 2, delay: 100, onMaxAttemptsReached })
    );
    
    const mockOperation = vi.fn().mockRejectedValue(new Error('Always fails'));

    let thrownError: Error;
    try {
      await act(async () => {
        await result.current.executeWithRetry(mockOperation);
        vi.advanceTimersByTime(100);
      });
    } catch (error) {
      thrownError = error as Error;
    }

    expect(thrownError!.message).toBe('Always fails');
    expect(mockOperation).toHaveBeenCalledTimes(2);
    expect(onMaxAttemptsReached).toHaveBeenCalled();
    expect(result.current.canRetry).toBe(false);
  });

  it('calls onRetry callback on each retry', async () => {
    const onRetry = vi.fn();
    const { result } = renderHook(() => 
      useRetry({ maxAttempts: 3, delay: 100, onRetry })
    );
    
    const mockOperation = vi.fn()
      .mockRejectedValueOnce(new Error('Fail 1'))
      .mockResolvedValue('success');

    await act(async () => {
      result.current.executeWithRetry(mockOperation);
      vi.advanceTimersByTime(100);
    });

    expect(onRetry).toHaveBeenCalledWith(1);
  });

  it('resets state correctly', () => {
    const { result } = renderHook(() => useRetry());
    
    act(() => {
      result.current.reset();
    });

    expect(result.current.attempts).toBe(0);
    expect(result.current.error).toBeNull();
    expect(result.current.canRetry).toBe(true);
    expect(result.current.isRetrying).toBe(false);
  });
});

describe('useApiWithRetry', () => {
  beforeEach(() => {
    vi.clearAllTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    vi.useFakeTimers();
  });

  it('executes API call successfully', async () => {
    const mockApiCall = vi.fn().mockResolvedValue({ data: 'test' });
    const { result } = renderHook(() => useApiWithRetry(mockApiCall));

    await act(async () => {
      // The hook should auto-execute on mount when enabled
    });

    expect(result.current.data).toEqual({ data: 'test' });
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('handles API call failure with retry', async () => {
    const mockApiCall = vi.fn()
      .mockRejectedValueOnce(new Error('API failed'))
      .mockResolvedValue({ data: 'success' });
    
    const { result } = renderHook(() => 
      useApiWithRetry(mockApiCall, { maxAttempts: 2, delay: 100 })
    );

    await act(async () => {
      vi.advanceTimersByTime(100);
    });

    expect(result.current.data).toEqual({ data: 'success' });
    expect(mockApiCall).toHaveBeenCalledTimes(2);
  });

  it('does not execute when disabled', () => {
    const mockApiCall = vi.fn().mockResolvedValue({ data: 'test' });
    const { result } = renderHook(() => 
      useApiWithRetry(mockApiCall, { enabled: false })
    );

    expect(mockApiCall).not.toHaveBeenCalled();
    expect(result.current.data).toBeNull();
  });

  it('provides refetch functionality', async () => {
    const mockApiCall = vi.fn().mockResolvedValue({ data: 'test' });
    const { result } = renderHook(() => useApiWithRetry(mockApiCall));

    await act(async () => {
      await result.current.refetch();
    });

    expect(mockApiCall).toHaveBeenCalledTimes(2); // Once on mount, once on refetch
  });
});