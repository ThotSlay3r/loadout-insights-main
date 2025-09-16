import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  AlertCircle,
  CheckCircle,
  Calendar,
  RefreshCw
} from 'lucide-react';
// import { useInvoiceData } from '@/hooks/use-invoice-data';
import { TimeRange } from '@/lib/types/analytics';
import { InvoiceStatus } from '@/lib/types/invoice';
import { 
  formatCurrency, 
  formatPercentage, 
  calculateCollectionRate,
  calculateOverdueRate,
  generateRevenueData
} from '@/lib/utils/financial-calculations';

interface InvoiceMetricsProps {
  className?: string;
  showTimeFilter?: boolean;
  defaultTimeRange?: TimeRange;
}

const TIME_RANGES = {
  '7d': { label: '7 Days', days: 7 },
  '30d': { label: '30 Days', days: 30 },
  '90d': { label: '90 Days', days: 90 },
  '1y': { label: '1 Year', days: 365 },
};

export function InvoiceMetricsNoCharts({ 
  className = '', 
  showTimeFilter = true,
  defaultTimeRange 
}: InvoiceMetricsProps) {
  console.log('InvoiceMetricsNoCharts: Component rendering');
  const [selectedTimeRange, setSelectedTimeRange] = useState<string>('30d');
  
  // Calculate time range
  const timeRange: TimeRange = defaultTimeRange || {
    start: new Date(Date.now() - TIME_RANGES[selectedTimeRange as keyof typeof TIME_RANGES].days * 24 * 60 * 60 * 1000),
    end: new Date(),
  };

  let hookData;
  try {
    hookData = useInvoiceData({ 
      timeRange,
      autoFetch: true 
    });
  } catch (error) {
    console.error('Error in useInvoiceData hook:', error);
    hookData = {
      metrics: null,
      invoices: null,
      metricsLoading: false,
      invoicesLoading: false,
      metricsError: 'Hook initialization failed',
      invoicesError: null,
      refreshMetrics: () => {},
      refreshInvoices: () => {}
    };
  }

  const { 
    metrics, 
    invoices, 
    metricsLoading, 
    invoicesLoading, 
    metricsError, 
    invoicesError,
    refreshMetrics,
    refreshInvoices
  } = hookData;

  const isLoading = metricsLoading || invoicesLoading;
  const error = metricsError || invoicesError;

  // Calculate additional metrics
  const collectionRate = invoices ? calculateCollectionRate(invoices) : 0;
  const overdueRate = invoices ? calculateOverdueRate(invoices) : 0;

  const handleRefresh = () => {
    refreshMetrics();
    refreshInvoices();
  };

  const handleTimeRangeChange = (value: string) => {
    setSelectedTimeRange(value);
  };

  if (error) {
    return (
      <div className={`space-y-4 ${className}`}>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Failed to load invoice metrics: {error}
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleRefresh}
              className="ml-2"
            >
              <RefreshCw className="h-3 w-3 mr-1" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header with filters */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Invoice Metrics</h2>
          <p className="text-muted-foreground">
            Financial analytics and payment tracking
          </p>
        </div>
        <div className="flex items-center gap-2">
          {showTimeFilter && (
            <Select value={selectedTimeRange} onValueChange={handleTimeRangeChange}>
              <SelectTrigger className="w-32">
                <Calendar className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(TIME_RANGES).map(([key, range]) => (
                  <SelectItem key={key} value={key}>
                    {range.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleRefresh}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Total Revenue */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {formatCurrency(metrics?.totalAmount || 0)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {metrics?.totalInvoices || 0} invoices
                </p>
              </>
            )}
          </CardContent>
        </Card>

        {/* Paid Amount */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Paid Amount</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <>
                <div className="text-2xl font-bold text-green-600">
                  {formatCurrency(metrics?.paidAmount || 0)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {formatPercentage(collectionRate)} collection rate
                </p>
              </>
            )}
          </CardContent>
        </Card>

        {/* Pending Amount */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Amount</CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <>
                <div className="text-2xl font-bold text-blue-600">
                  {formatCurrency(metrics?.pendingAmount || 0)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Awaiting payment
                </p>
              </>
            )}
          </CardContent>
        </Card>

        {/* Overdue Amount */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Amount</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <>
                <div className="text-2xl font-bold text-red-600">
                  {formatCurrency(metrics?.overdueAmount || 0)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {formatPercentage(overdueRate)} overdue rate
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Summary Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Performance</CardTitle>
          <CardDescription>
            Key payment and collection metrics
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="grid gap-4 md:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-3">
              <div className="flex items-center space-x-2">
                <Clock className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Avg Payment Time</p>
                  <p className="text-2xl font-bold">
                    {metrics?.averagePaymentTime?.toFixed(1) || 0} days
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-sm font-medium">Collection Rate</p>
                  <p className="text-2xl font-bold text-green-600">
                    {formatPercentage(collectionRate)}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <TrendingDown className="h-5 w-5 text-red-600" />
                <div>
                  <p className="text-sm font-medium">Overdue Rate</p>
                  <p className="text-2xl font-bold text-red-600">
                    {formatPercentage(overdueRate)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Debug Info */}
      <Card>
        <CardHeader>
          <CardTitle>Debug Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <p><strong>Loading:</strong> {isLoading ? 'Yes' : 'No'}</p>
            <p><strong>Error:</strong> {error || 'None'}</p>
            <p><strong>Metrics:</strong> {metrics ? 'Loaded' : 'Not loaded'}</p>
            <p><strong>Invoices:</strong> {invoices ? `${invoices.length} items` : 'Not loaded'}</p>
            <p><strong>Time Range:</strong> {timeRange.start.toLocaleDateString()} - {timeRange.end.toLocaleDateString()}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}