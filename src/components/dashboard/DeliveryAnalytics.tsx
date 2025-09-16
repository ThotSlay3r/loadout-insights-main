import React from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Area,
  AreaChart,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  Truck,
  MapPin,
  BarChart3,
  LineChart as LineChartIcon,
  AreaChart as AreaChartIcon
} from 'lucide-react';
import { DeliveryMetrics, DeliveryTrend, TimeRange } from '@/lib/types';
import { formatPercentage, formatTrend } from '@/lib/utils/chart-utils';

export type DeliveryChartType = 'line' | 'bar' | 'area';

export interface DeliveryAnalyticsProps {
  data: DeliveryMetrics[];
  chartType?: DeliveryChartType;
  showTrends?: boolean;
  timeRange?: TimeRange;
  onTimeThreshold?: number; // Percentage threshold for on-time delivery alerts
  className?: string;
}

interface DeliveryTooltipProps {
  active?: boolean;
  payload?: Array<{
    value: number;
    dataKey: string;
    color: string;
  }>;
  label?: string;
}

const DeliveryTooltip: React.FC<DeliveryTooltipProps> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-background border border-border rounded-lg p-3 shadow-lg">
        <p className="font-medium mb-2">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm" style={{ color: entry.color }}>
            {entry.dataKey === 'onTimeCount' && 'On-time: '}
            {entry.dataKey === 'lateCount' && 'Late: '}
            {entry.dataKey === 'averageTime' && 'Avg Time: '}
            <span className="font-medium">
              {entry.dataKey === 'averageTime' 
                ? `${entry.value} days` 
                : entry.value
              }
            </span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const EmptyState: React.FC = () => (
  <div className="flex flex-col items-center justify-center h-64 text-center">
    <Truck className="h-12 w-12 text-muted-foreground mb-4" />
    <h3 className="text-lg font-medium text-foreground mb-2">No Delivery Data Available</h3>
    <p className="text-sm text-muted-foreground max-w-sm">
      There are no delivery records to display. Complete some deliveries to see performance analytics.
    </p>
  </div>
);

export const DeliveryAnalytics: React.FC<DeliveryAnalyticsProps> = ({
  data,
  chartType = 'line',
  showTrends = true,
  timeRange,
  onTimeThreshold = 90,
  className = '',
}) => {
  const [currentChartType, setCurrentChartType] = React.useState<DeliveryChartType>(chartType);

  const deliveryData = React.useMemo(() => {
    if (!data || data.length === 0) return null;
    
    const latestMetrics = data[0];
    return {
      metrics: latestMetrics,
      trends: latestMetrics.deliveryTrends.map(trend => ({
        ...trend,
        onTimeRate: trend.onTimeCount + trend.lateCount > 0 
          ? (trend.onTimeCount / (trend.onTimeCount + trend.lateCount)) * 100 
          : 0,
        totalDeliveries: trend.onTimeCount + trend.lateCount,
      })),
    };
  }, [data]);

  const hasData = deliveryData && deliveryData.trends.length > 0;

  const isPerformanceBelowThreshold = deliveryData && deliveryData.metrics.onTimeRate < onTimeThreshold;

  const renderKPICards = () => {
    if (!deliveryData) return null;

    const { metrics } = deliveryData;
    const onTimeRateTrend = metrics.deliveryTrends.length >= 2 
      ? ((metrics.deliveryTrends[metrics.deliveryTrends.length - 1].onTimeCount / 
          (metrics.deliveryTrends[metrics.deliveryTrends.length - 1].onTimeCount + 
           metrics.deliveryTrends[metrics.deliveryTrends.length - 1].lateCount)) * 100) -
        ((metrics.deliveryTrends[metrics.deliveryTrends.length - 2].onTimeCount / 
          (metrics.deliveryTrends[metrics.deliveryTrends.length - 2].onTimeCount + 
           metrics.deliveryTrends[metrics.deliveryTrends.length - 2].lateCount)) * 100)
      : 0;

    const avgTimeTrend = metrics.deliveryTrends.length >= 2
      ? metrics.deliveryTrends[metrics.deliveryTrends.length - 2].averageTime - 
        metrics.deliveryTrends[metrics.deliveryTrends.length - 1].averageTime
      : 0;

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Deliveries</p>
                <p className="text-2xl font-bold">{metrics.totalDeliveries}</p>
              </div>
              <Truck className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">On-Time Rate</p>
                <p className="text-2xl font-bold">{formatPercentage(metrics.onTimeRate)}</p>
                {showTrends && (
                  <div className="flex items-center mt-1">
                    {onTimeRateTrend > 0 ? (
                      <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
                    ) : onTimeRateTrend < 0 ? (
                      <TrendingDown className="h-3 w-3 text-red-500 mr-1" />
                    ) : null}
                    <span className={`text-xs ${
                      onTimeRateTrend > 0 ? 'text-green-500' : 
                      onTimeRateTrend < 0 ? 'text-red-500' : 'text-muted-foreground'
                    }`}>
                      {Math.abs(onTimeRateTrend).toFixed(1)}%
                    </span>
                  </div>
                )}
              </div>
              <CheckCircle className={`h-8 w-8 ${
                metrics.onTimeRate >= onTimeThreshold ? 'text-green-500' : 'text-yellow-500'
              }`} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Late Deliveries</p>
                <p className="text-2xl font-bold">{metrics.lateDeliveries}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Delivery Time</p>
                <p className="text-2xl font-bold">{metrics.averageDeliveryTime.toFixed(1)} days</p>
                {showTrends && (
                  <div className="flex items-center mt-1">
                    {avgTimeTrend > 0 ? (
                      <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
                    ) : avgTimeTrend < 0 ? (
                      <TrendingDown className="h-3 w-3 text-red-500 mr-1" />
                    ) : null}
                    <span className={`text-xs ${
                      avgTimeTrend > 0 ? 'text-green-500' : 
                      avgTimeTrend < 0 ? 'text-red-500' : 'text-muted-foreground'
                    }`}>
                      {Math.abs(avgTimeTrend).toFixed(1)}d
                    </span>
                  </div>
                )}
              </div>
              <Clock className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderLineChart = () => (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={deliveryData?.trends} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis
          dataKey="period"
          className="text-xs fill-muted-foreground"
          tick={{ fontSize: 12 }}
        />
        <YAxis
          yAxisId="count"
          className="text-xs fill-muted-foreground"
          tick={{ fontSize: 12 }}
        />
        <YAxis
          yAxisId="time"
          orientation="right"
          className="text-xs fill-muted-foreground"
          tick={{ fontSize: 12 }}
        />
        <Tooltip content={<DeliveryTooltip />} />
        <Legend />
        <Line
          yAxisId="count"
          type="monotone"
          dataKey="onTimeCount"
          stroke="hsl(var(--chart-1))"
          strokeWidth={2}
          dot={{ r: 4 }}
          name="On-time Deliveries"
        />
        <Line
          yAxisId="count"
          type="monotone"
          dataKey="lateCount"
          stroke="hsl(var(--chart-2))"
          strokeWidth={2}
          dot={{ r: 4 }}
          name="Late Deliveries"
        />
        <Line
          yAxisId="time"
          type="monotone"
          dataKey="averageTime"
          stroke="hsl(var(--chart-3))"
          strokeWidth={2}
          dot={{ r: 4 }}
          strokeDasharray="5 5"
          name="Avg Time (days)"
        />
      </LineChart>
    </ResponsiveContainer>
  );

  const renderBarChart = () => (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={deliveryData?.trends} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis
          dataKey="period"
          className="text-xs fill-muted-foreground"
          tick={{ fontSize: 12 }}
        />
        <YAxis
          className="text-xs fill-muted-foreground"
          tick={{ fontSize: 12 }}
        />
        <Tooltip content={<DeliveryTooltip />} />
        <Legend />
        <Bar
          dataKey="onTimeCount"
          fill="hsl(var(--chart-1))"
          radius={[4, 4, 0, 0]}
          name="On-time Deliveries"
        />
        <Bar
          dataKey="lateCount"
          fill="hsl(var(--chart-2))"
          radius={[4, 4, 0, 0]}
          name="Late Deliveries"
        />
      </BarChart>
    </ResponsiveContainer>
  );

  const renderAreaChart = () => (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={deliveryData?.trends} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis
          dataKey="period"
          className="text-xs fill-muted-foreground"
          tick={{ fontSize: 12 }}
        />
        <YAxis
          className="text-xs fill-muted-foreground"
          tick={{ fontSize: 12 }}
        />
        <Tooltip content={<DeliveryTooltip />} />
        <Legend />
        <Area
          type="monotone"
          dataKey="onTimeCount"
          stackId="1"
          stroke="hsl(var(--chart-1))"
          fill="hsl(var(--chart-1))"
          fillOpacity={0.6}
          name="On-time Deliveries"
        />
        <Area
          type="monotone"
          dataKey="lateCount"
          stackId="1"
          stroke="hsl(var(--chart-2))"
          fill="hsl(var(--chart-2))"
          fillOpacity={0.6}
          name="Late Deliveries"
        />
      </AreaChart>
    </ResponsiveContainer>
  );

  const renderChart = () => {
    switch (currentChartType) {
      case 'bar':
        return renderBarChart();
      case 'area':
        return renderAreaChart();
      default:
        return renderLineChart();
    }
  };

  const renderPerformanceAlert = () => {
    if (!isPerformanceBelowThreshold || !deliveryData) return null;

    return (
      <Alert className="mb-4 border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950">
        <AlertTriangle className="h-4 w-4 text-orange-600" />
        <AlertDescription className="text-orange-800 dark:text-orange-200">
          On-time delivery rate ({formatPercentage(deliveryData.metrics.onTimeRate)}) is below the 
          threshold of {formatPercentage(onTimeThreshold)}. Consider reviewing delivery processes 
          and route optimization.
        </AlertDescription>
      </Alert>
    );
  };

  return (
    <div className={className}>
      {renderKPICards()}
      {renderPerformanceAlert()}
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div>
            <CardTitle className="text-lg font-medium">Delivery Performance Trends</CardTitle>
            <CardDescription>
              Track delivery performance over time with on-time rates and average delivery times
              {timeRange && (
                <span className="block text-xs mt-1">
                  {timeRange.start.toLocaleDateString()} - {timeRange.end.toLocaleDateString()}
                </span>
              )}
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button
              variant={currentChartType === 'line' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCurrentChartType('line')}
              className="h-8 w-8 p-0"
            >
              <LineChartIcon className="h-4 w-4" />
            </Button>
            <Button
              variant={currentChartType === 'bar' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCurrentChartType('bar')}
              className="h-8 w-8 p-0"
            >
              <BarChart3 className="h-4 w-4" />
            </Button>
            <Button
              variant={currentChartType === 'area' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCurrentChartType('area')}
              className="h-8 w-8 p-0"
            >
              <AreaChartIcon className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {!hasData ? <EmptyState /> : renderChart()}
        </CardContent>
      </Card>

      {hasData && showTrends && deliveryData && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="text-lg font-medium">Route Insights</CardTitle>
            <CardDescription>
              Geographic and route-based delivery performance indicators
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-3 p-3 rounded-lg bg-muted/50">
                <MapPin className="h-8 w-8 text-blue-500" />
                <div>
                  <p className="text-sm font-medium">Average Route Distance</p>
                  <p className="text-lg font-bold">245 miles</p>
                  <p className="text-xs text-muted-foreground">Per delivery route</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 p-3 rounded-lg bg-muted/50">
                <Truck className="h-8 w-8 text-green-500" />
                <div>
                  <p className="text-sm font-medium">Route Efficiency</p>
                  <p className="text-lg font-bold">87%</p>
                  <p className="text-xs text-muted-foreground">Optimal vs actual</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 p-3 rounded-lg bg-muted/50">
                <Clock className="h-8 w-8 text-orange-500" />
                <div>
                  <p className="text-sm font-medium">Peak Delivery Hours</p>
                  <p className="text-lg font-bold">2-4 PM</p>
                  <p className="text-xs text-muted-foreground">Highest success rate</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default DeliveryAnalytics;