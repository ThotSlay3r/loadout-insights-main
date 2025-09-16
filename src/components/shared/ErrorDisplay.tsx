import React from 'react';
import { AlertTriangle, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card, CardContent } from '@/components/ui/card';

export interface ErrorDisplayProps {
  error: Error | string;
  onRetry?: () => void;
  retryLabel?: string;
  showRetry?: boolean;
  variant?: 'alert' | 'card' | 'inline';
  size?: 'sm' | 'md' | 'lg';
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({
  error,
  onRetry,
  retryLabel = 'Try Again',
  showRetry = true,
  variant = 'alert',
  size = 'md'
}) => {
  const errorMessage = typeof error === 'string' ? error : error.message;
  
  const sizeClasses = {
    sm: 'p-2',
    md: 'p-4',
    lg: 'p-6'
  };

  const content = (
    <>
      <div className="flex items-start space-x-2">
        <AlertTriangle className="h-4 w-4 mt-0.5 text-destructive" />
        <div className="flex-1">
          <p className="text-sm font-medium text-destructive">Error</p>
          <p className="text-sm text-muted-foreground mt-1">{errorMessage}</p>
        </div>
      </div>
      {showRetry && onRetry && (
        <div className="mt-3">
          <Button onClick={onRetry} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            {retryLabel}
          </Button>
        </div>
      )}
    </>
  );

  if (variant === 'card') {
    return (
      <Card>
        <CardContent className={sizeClasses[size]}>
          {content}
        </CardContent>
      </Card>
    );
  }

  if (variant === 'inline') {
    return (
      <div className={`${sizeClasses[size]} border border-destructive/20 rounded-md bg-destructive/5`}>
        {content}
      </div>
    );
  }

  return (
    <Alert variant="destructive">
      <AlertTriangle className="h-4 w-4" />
      <AlertTitle>Error</AlertTitle>
      <AlertDescription className="mt-2">
        {errorMessage}
        {showRetry && onRetry && (
          <div className="mt-3">
            <Button onClick={onRetry} variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              {retryLabel}
            </Button>
          </div>
        )}
      </AlertDescription>
    </Alert>
  );
};

// Network Error Component
export const NetworkError: React.FC<{ onRetry?: () => void }> = ({ onRetry }) => {
  return (
    <ErrorDisplay
      error="Unable to connect to the server. Please check your internet connection."
      onRetry={onRetry}
      retryLabel="Retry Connection"
      variant="card"
    />
  );
};

// Data Not Found Component
export const DataNotFound: React.FC<{ message?: string; onRefresh?: () => void }> = ({ 
  message = "No data available", 
  onRefresh 
}) => {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center py-8">
        <div className="text-muted-foreground mb-4">
          <WifiOff className="h-12 w-12" />
        </div>
        <h3 className="text-lg font-medium mb-2">No Data Found</h3>
        <p className="text-sm text-muted-foreground text-center mb-4">{message}</p>
        {onRefresh && (
          <Button onClick={onRefresh} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

// API Error Component
export const APIError: React.FC<{ 
  error: any; 
  onRetry?: () => void;
  context?: string;
}> = ({ error, onRetry, context }) => {
  const getErrorMessage = (err: any) => {
    if (err?.response?.data?.message) return err.response.data.message;
    if (err?.message) return err.message;
    if (typeof err === 'string') return err;
    return 'An unexpected error occurred';
  };

  const getErrorTitle = (err: any) => {
    if (err?.response?.status === 404) return 'Data Not Found';
    if (err?.response?.status === 401) return 'Authentication Required';
    if (err?.response?.status === 403) return 'Access Denied';
    if (err?.response?.status >= 500) return 'Server Error';
    return 'Request Failed';
  };

  return (
    <Alert variant="destructive">
      <AlertTriangle className="h-4 w-4" />
      <AlertTitle>{getErrorTitle(error)}</AlertTitle>
      <AlertDescription className="mt-2">
        {context && <span className="font-medium">{context}: </span>}
        {getErrorMessage(error)}
        {onRetry && (
          <div className="mt-3">
            <Button onClick={onRetry} variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
          </div>
        )}
      </AlertDescription>
    </Alert>
  );
};