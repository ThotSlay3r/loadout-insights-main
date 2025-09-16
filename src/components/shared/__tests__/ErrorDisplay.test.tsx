import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import {
  ErrorDisplay,
  NetworkError,
  DataNotFound,
  APIError
} from '../ErrorDisplay';

describe('ErrorDisplay', () => {
  it('renders error message from string', () => {
    render(<ErrorDisplay error="Test error message" />);
    
    expect(screen.getByText('Error')).toBeInTheDocument();
    expect(screen.getByText('Test error message')).toBeInTheDocument();
  });

  it('renders error message from Error object', () => {
    const error = new Error('Test error object');
    render(<ErrorDisplay error={error} />);
    
    expect(screen.getByText('Test error object')).toBeInTheDocument();
  });

  it('renders retry button when onRetry is provided', () => {
    const onRetry = vi.fn();
    render(<ErrorDisplay error="Test error" onRetry={onRetry} />);
    
    const retryButton = screen.getByRole('button', { name: /try again/i });
    expect(retryButton).toBeInTheDocument();
    
    fireEvent.click(retryButton);
    expect(onRetry).toHaveBeenCalled();
  });

  it('does not render retry button when showRetry is false', () => {
    const onRetry = vi.fn();
    render(<ErrorDisplay error="Test error" onRetry={onRetry} showRetry={false} />);
    
    expect(screen.queryByRole('button', { name: /try again/i })).not.toBeInTheDocument();
  });

  it('renders with custom retry label', () => {
    const onRetry = vi.fn();
    render(<ErrorDisplay error="Test error" onRetry={onRetry} retryLabel="Retry Now" />);
    
    expect(screen.getByRole('button', { name: /retry now/i })).toBeInTheDocument();
  });

  it('renders as card variant', () => {
    render(<ErrorDisplay error="Test error" variant="card" />);
    
    // Card variant should not have alert role
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('renders as inline variant', () => {
    render(<ErrorDisplay error="Test error" variant="inline" />);
    
    // Inline variant should not have alert role
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

describe('NetworkError', () => {
  it('renders network error message', () => {
    render(<NetworkError />);
    
    expect(screen.getByText(/unable to connect to the server/i)).toBeInTheDocument();
  });

  it('renders retry button when onRetry is provided', () => {
    const onRetry = vi.fn();
    render(<NetworkError onRetry={onRetry} />);
    
    const retryButton = screen.getByRole('button', { name: /retry connection/i });
    expect(retryButton).toBeInTheDocument();
    
    fireEvent.click(retryButton);
    expect(onRetry).toHaveBeenCalled();
  });
});

describe('DataNotFound', () => {
  it('renders default no data message', () => {
    render(<DataNotFound />);
    
    expect(screen.getByText('No Data Found')).toBeInTheDocument();
    expect(screen.getByText('No data available')).toBeInTheDocument();
  });

  it('renders custom message', () => {
    render(<DataNotFound message="Custom no data message" />);
    
    expect(screen.getByText('Custom no data message')).toBeInTheDocument();
  });

  it('renders refresh button when onRefresh is provided', () => {
    const onRefresh = vi.fn();
    render(<DataNotFound onRefresh={onRefresh} />);
    
    const refreshButton = screen.getByRole('button', { name: /refresh/i });
    expect(refreshButton).toBeInTheDocument();
    
    fireEvent.click(refreshButton);
    expect(onRefresh).toHaveBeenCalled();
  });
});

describe('APIError', () => {
  it('renders API error with response message', () => {
    const error = {
      response: {
        status: 404,
        data: { message: 'Resource not found' }
      }
    };
    
    render(<APIError error={error} />);
    
    expect(screen.getByText('Data Not Found')).toBeInTheDocument();
    expect(screen.getByText('Resource not found')).toBeInTheDocument();
  });

  it('renders API error with context', () => {
    const error = new Error('Network failed');
    render(<APIError error={error} context="Loading user data" />);
    
    expect(screen.getByText('Loading user data:')).toBeInTheDocument();
    expect(screen.getByText('Network failed')).toBeInTheDocument();
  });

  it('renders different titles based on status code', () => {
    const error401 = { response: { status: 401 } };
    const { rerender } = render(<APIError error={error401} />);
    expect(screen.getByText('Authentication Required')).toBeInTheDocument();

    const error403 = { response: { status: 403 } };
    rerender(<APIError error={error403} />);
    expect(screen.getByText('Access Denied')).toBeInTheDocument();

    const error500 = { response: { status: 500 } };
    rerender(<APIError error={error500} />);
    expect(screen.getByText('Server Error')).toBeInTheDocument();
  });

  it('renders retry button when onRetry is provided', () => {
    const onRetry = vi.fn();
    const error = new Error('Test error');
    
    render(<APIError error={error} onRetry={onRetry} />);
    
    const retryButton = screen.getByRole('button', { name: /try again/i });
    expect(retryButton).toBeInTheDocument();
    
    fireEvent.click(retryButton);
    expect(onRetry).toHaveBeenCalled();
  });
});