import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ErrorBoundary, DashboardErrorBoundary } from '@/components/shared/ErrorBoundary';
import { 
  ErrorDisplay, 
  NetworkError, 
  DataNotFound, 
  APIError 
} from '@/components/shared/ErrorDisplay';
import { 
  KPICardSkeleton, 
  ChartSkeleton, 
  TableSkeleton, 
  DashboardSkeleton,
  LoadingSpinner,
  InlineLoader
} from '@/components/shared/SkeletonLoaders';
import { useRetry, useApiWithRetry } from '@/hooks/use-retry';
import { useErrorHandling, useAsyncOperation } from '@/hooks/use-error-handling';
import { AlertTriangle, CheckCircle, XCircle, Loader2 } from 'lucide-react';

// Component that throws an error for testing
const ErrorThrowingComponent: React.FC<{ shouldThrow: boolean }> = ({ shouldThrow }) => {
  if (shouldThrow) {
    throw new Error('This is a test error from ErrorThrowingComponent');
  }
  return <div className="p-4 bg-green-50 rounded">Component loaded successfully!</div>;
};

// Simulated API call that can fail
const simulateApiCall = async (shouldFail: boolean = false, delay: number = 1000): Promise<string> => {
  await new Promise(resolve => setTimeout(resolve, delay));
  
  if (shouldFail) {
    throw new Error('Simulated API failure');
  }
  
  return 'API call successful!';
};

// Network simulation component
const NetworkSimulation: React.FC = () => {
  const [networkStatus, setNetworkStatus] = useState<'online' | 'offline' | 'slow'>('online');
  
  const apiCall = useApiWithRetry(
    () => simulateApiCall(networkStatus === 'offline', networkStatus === 'slow' ? 3000 : 1000),
    {
      maxAttempts: 3,
      delay: 1000,
      onRetry: (attempt) => console.log(`Retry attempt ${attempt}`)
    }
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Network Simulation</CardTitle>
        <CardDescription>Test API calls with different network conditions</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Button 
            variant={networkStatus === 'online' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setNetworkStatus('online')}
          >
            Online
          </Button>
          <Button 
            variant={networkStatus === 'slow' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setNetworkStatus('slow')}
          >
            Slow
          </Button>
          <Button 
            variant={networkStatus === 'offline' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setNetworkStatus('offline')}
          >
            Offline
          </Button>
        </div>
        
        <div className="flex items-center gap-2">
          <Badge variant={networkStatus === 'online' ? 'default' : 'destructive'}>
            {networkStatus}
          </Badge>
          <Button onClick={apiCall.refetch} disabled={apiCall.loading} size="sm">
            {apiCall.loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Test API Call'}
          </Button>
        </div>

        {apiCall.loading && <InlineLoader message="Making API call..." />}
        
        {apiCall.error && (
          <ErrorDisplay 
            error={apiCall.error}
            onRetry={apiCall.canRetry ? apiCall.refetch : undefined}
            variant="inline"
          />
        )}
        
        {apiCall.data && (
          <div className="flex items-center gap-2 text-green-600">
            <CheckCircle className="h-4 w-4" />
            <span>{apiCall.data}</span>
          </div>
        )}
        
        {apiCall.attempts > 0 && (
          <div className="text-sm text-muted-foreground">
            Attempts: {apiCall.attempts}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Retry mechanism demo
const RetryDemo: React.FC = () => {
  const [shouldFail, setShouldFail] = useState(true);
  
  const asyncOp = useAsyncOperation(
    () => simulateApiCall(shouldFail),
    [shouldFail]
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Retry Mechanism</CardTitle>
        <CardDescription>Test automatic retry functionality</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Button 
            variant={shouldFail ? 'destructive' : 'default'}
            size="sm"
            onClick={() => setShouldFail(!shouldFail)}
          >
            {shouldFail ? 'Will Fail' : 'Will Succeed'}
          </Button>
          <Button 
            onClick={asyncOp.execute} 
            disabled={asyncOp.loading}
            size="sm"
          >
            {asyncOp.loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Execute'}
          </Button>
          {asyncOp.canRetry && (
            <Button 
              onClick={asyncOp.retry} 
              disabled={asyncOp.loading}
              variant="outline"
              size="sm"
            >
              Retry ({asyncOp.retryCount}/3)
            </Button>
          )}
        </div>

        {asyncOp.loading && <InlineLoader />}
        
        {asyncOp.error && (
          <div className="flex items-center gap-2 text-red-600">
            <XCircle className="h-4 w-4" />
            <span>{asyncOp.error.message}</span>
          </div>
        )}
        
        {asyncOp.data && (
          <div className="flex items-center gap-2 text-green-600">
            <CheckCircle className="h-4 w-4" />
            <span>{asyncOp.data}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export const ErrorHandlingDemo: React.FC = () => {
  const [throwError, setThrowError] = useState(false);
  const [showSkeletons, setShowSkeletons] = useState(false);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Error Handling & Loading States Demo</h1>
        <p className="text-muted-foreground">
          Comprehensive demonstration of error boundaries, loading states, and retry mechanisms
        </p>
      </div>

      <Tabs defaultValue="error-boundary" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="error-boundary">Error Boundary</TabsTrigger>
          <TabsTrigger value="loading-states">Loading States</TabsTrigger>
          <TabsTrigger value="error-displays">Error Displays</TabsTrigger>
          <TabsTrigger value="retry-mechanisms">Retry Mechanisms</TabsTrigger>
        </TabsList>

        <TabsContent value="error-boundary" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Error Boundary Testing</CardTitle>
              <CardDescription>Test error boundaries with components that throw errors</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button 
                onClick={() => setThrowError(!throwError)}
                variant={throwError ? 'destructive' : 'default'}
              >
                {throwError ? 'Component Will Throw Error' : 'Component Will Work'}
              </Button>
              
              <ErrorBoundary>
                <ErrorThrowingComponent shouldThrow={throwError} />
              </ErrorBoundary>
              
              <div className="mt-6">
                <h4 className="font-medium mb-2">Dashboard Error Boundary:</h4>
                <DashboardErrorBoundary>
                  <ErrorThrowingComponent shouldThrow={throwError} />
                </DashboardErrorBoundary>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="loading-states" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Loading States & Skeletons</CardTitle>
              <CardDescription>Various loading indicators and skeleton components</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button onClick={() => setShowSkeletons(!showSkeletons)}>
                {showSkeletons ? 'Hide Skeletons' : 'Show Skeletons'}
              </Button>
              
              {showSkeletons && (
                <div className="space-y-6">
                  <div>
                    <h4 className="font-medium mb-2">Loading Spinners:</h4>
                    <div className="flex gap-4 items-center">
                      <LoadingSpinner size="sm" />
                      <LoadingSpinner size="md" />
                      <LoadingSpinner size="lg" />
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">KPI Card Skeleton:</h4>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                      <KPICardSkeleton />
                      <KPICardSkeleton />
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Chart Skeleton:</h4>
                    <ChartSkeleton height={200} />
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Table Skeleton:</h4>
                    <TableSkeleton rows={3} columns={3} />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="error-displays" className="space-y-4">
          <div className="grid gap-4">
            <ErrorDisplay 
              error="This is a sample error message"
              onRetry={() => console.log('Retry clicked')}
              variant="alert"
            />
            
            <ErrorDisplay 
              error={new Error('Network connection failed')}
              onRetry={() => console.log('Retry clicked')}
              variant="card"
            />
            
            <ErrorDisplay 
              error="Inline error display"
              variant="inline"
              showRetry={false}
            />
            
            <NetworkError onRetry={() => console.log('Network retry')} />
            
            <DataNotFound 
              message="No loadout data found for the selected filters"
              onRefresh={() => console.log('Refresh clicked')}
            />
            
            <APIError 
              error={{ 
                response: { 
                  status: 404, 
                  data: { message: 'Loadout not found' } 
                } 
              }}
              onRetry={() => console.log('API retry')}
              context="Loading loadout data"
            />
          </div>
        </TabsContent>

        <TabsContent value="retry-mechanisms" className="space-y-4">
          <div className="grid gap-4">
            <NetworkSimulation />
            <RetryDemo />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};