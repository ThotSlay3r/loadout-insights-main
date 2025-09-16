import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import DeliveryAnalytics from '@/components/dashboard/DeliveryAnalytics';
import { DeliveryMetrics } from '@/lib/types';
import { ArrowLeft, RefreshCw, Calendar, TrendingUp, TrendingDown } from 'lucide-react';

// Mock delivery data for demonstration
const mockDeliveryMetrics: DeliveryMetrics[] = [
  {
    totalDeliveries: 245,
    onTimeDeliveries: 231,
    lateDeliveries: 14,
    onTimeRate: 94.3,
    averageDeliveryTime: 1.8,
    deliveryTrends: [
      {
        period: '2024-01-01',
        onTimeCount: 42,
        lateCount: 3,
        averageTime: 2.1,
      },
      {
        period: '2024-01-08',
        onTimeCount: 48,
        lateCount: 2,
        averageTime: 1.9,
      },
      {
        period: '2024-01-15',
        onTimeCount: 52,
        lateCount: 3,
        averageTime: 1.7,
      },
      {
        period: '2024-01-22',
        onTimeCount: 49,
        lateCount: 4,
        averageTime: 1.8,
      },
      {
        period: '2024-01-29',
        onTimeCount: 40,
        lateCount: 2,
        averageTime: 1.6,
      },
    ],
  },
];

const mockDeliveryMetricsBelowThreshold: DeliveryMetrics[] = [
  {
    totalDeliveries: 180,
    onTimeDeliveries: 153,
    lateDeliveries: 27,
    onTimeRate: 85.0,
    averageDeliveryTime: 2.4,
    deliveryTrends: [
      {
        period: '2024-01-01',
        onTimeCount: 35,
        lateCount: 8,
        averageTime: 2.8,
      },
      {
        period: '2024-01-08',
        onTimeCount: 32,
        lateCount: 6,
        averageTime: 2.5,
      },
      {
        period: '2024-01-15',
        onTimeCount: 38,
        lateCount: 7,
        averageTime: 2.3,
      },
      {
        period: '2024-01-22',
        onTimeCount: 28,
        lateCount: 4,
        averageTime: 2.1,
      },
      {
        period: '2024-01-29',
        onTimeCount: 20,
        lateCount: 2,
        averageTime: 1.9,
      },
    ],
  },
];

const DeliveryAnalyticsDemo: React.FC = () => {
  const [selectedDataset, setSelectedDataset] = React.useState<'good' | 'poor'>('good');
  const [refreshKey, setRefreshKey] = React.useState(0);

  const currentData = selectedDataset === 'good' ? mockDeliveryMetrics : mockDeliveryMetricsBelowThreshold;
  const timeRange = {
    start: new Date('2024-01-01'),
    end: new Date('2024-01-31'),
  };

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleGoBack = () => {
    window.history.back();
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm" onClick={handleGoBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Delivery Analytics Demo</h1>
            <p className="text-muted-foreground">
              Interactive demonstration of delivery performance analytics and insights
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={handleRefresh}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Badge variant="secondary">
            <Calendar className="h-3 w-3 mr-1" />
            January 2024
          </Badge>
        </div>
      </div>

      {/* Demo Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Demo Controls</CardTitle>
          <CardDescription>
            Switch between different delivery performance scenarios to see how the analytics adapt
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button
              variant={selectedDataset === 'good' ? 'default' : 'outline'}
              onClick={() => setSelectedDataset('good')}
              className="flex items-center space-x-2"
            >
              <TrendingUp className="h-4 w-4" />
              <span>Good Performance (94.3% On-Time)</span>
            </Button>
            <Button
              variant={selectedDataset === 'poor' ? 'default' : 'outline'}
              onClick={() => setSelectedDataset('poor')}
              className="flex items-center space-x-2"
            >
              <TrendingDown className="h-4 w-4" />
              <span>Poor Performance (85.0% On-Time)</span>
            </Button>
          </div>
          
          <Separator className="my-4" />
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div>
              <h4 className="font-medium mb-2">Current Dataset Features:</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>• {currentData[0].totalDeliveries} total deliveries</li>
                <li>• {currentData[0].onTimeRate.toFixed(1)}% on-time rate</li>
                <li>• {currentData[0].averageDeliveryTime.toFixed(1)} days avg time</li>
                <li>• {currentData[0].deliveryTrends.length} weeks of trend data</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">Analytics Features:</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>• Real-time KPI cards</li>
                <li>• Interactive trend charts</li>
                <li>• Performance threshold alerts</li>
                <li>• Route insights dashboard</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">Chart Types:</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>• Line chart (default)</li>
                <li>• Bar chart comparison</li>
                <li>• Area chart stacked</li>
                <li>• Dual-axis time series</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">Performance Indicators:</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>• On-time delivery tracking</li>
                <li>• Average delivery time</li>
                <li>• Late delivery analysis</li>
                <li>• Geographic insights</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Delivery Analytics Component */}
      <div key={refreshKey}>
        <DeliveryAnalytics
          data={currentData}
          showTrends={true}
          timeRange={timeRange}
          onTimeThreshold={90}
          className="space-y-6"
        />
      </div>

      {/* Feature Highlights */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Component Features</CardTitle>
          <CardDescription>
            Key capabilities demonstrated in this delivery analytics component
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-3">📊 Performance Metrics</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• <strong>Total Deliveries:</strong> Complete count of delivered loadouts</li>
                <li>• <strong>On-Time Rate:</strong> Percentage of deliveries completed on or before estimated time</li>
                <li>• <strong>Late Deliveries:</strong> Count and tracking of delayed deliveries</li>
                <li>• <strong>Average Time:</strong> Mean delivery time from creation to completion</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-3">📈 Trend Analysis</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• <strong>Time Series Charts:</strong> Weekly delivery performance trends</li>
                <li>• <strong>Dual Metrics:</strong> On-time vs late delivery comparison</li>
                <li>• <strong>Performance Indicators:</strong> Visual trend arrows and percentages</li>
                <li>• <strong>Chart Flexibility:</strong> Multiple visualization options</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-3">🚨 Smart Alerts</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• <strong>Threshold Monitoring:</strong> Automatic alerts when performance drops</li>
                <li>• <strong>Actionable Insights:</strong> Specific recommendations for improvement</li>
                <li>• <strong>Color Coding:</strong> Visual indicators for performance levels</li>
                <li>• <strong>Trend Warnings:</strong> Early detection of declining performance</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-3">🗺️ Route Intelligence</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• <strong>Geographic Insights:</strong> Route distance and efficiency metrics</li>
                <li>• <strong>Peak Hours Analysis:</strong> Optimal delivery time identification</li>
                <li>• <strong>Route Optimization:</strong> Performance vs distance correlation</li>
                <li>• <strong>Driver Performance:</strong> Individual and aggregate statistics</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Usage Instructions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">How to Use</CardTitle>
          <CardDescription>
            Interactive elements and navigation guide
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 text-sm">
            <div>
              <h4 className="font-medium mb-2">🎛️ Interactive Controls:</h4>
              <p className="text-muted-foreground mb-2">
                Use the chart type buttons in the top-right corner of the trends chart to switch between:
              </p>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                <li>Line Chart: Best for trend analysis over time</li>
                <li>Bar Chart: Good for period-to-period comparisons</li>
                <li>Area Chart: Effective for showing cumulative performance</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">📊 Data Interpretation:</h4>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
                <li>Green indicators show positive performance or improving trends</li>
                <li>Orange/Yellow indicators suggest areas needing attention</li>
                <li>Red indicators highlight critical issues requiring immediate action</li>
                <li>Hover over chart elements to see detailed tooltips</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">⚠️ Alert System:</h4>
              <p className="text-muted-foreground">
                The component automatically displays performance alerts when on-time delivery rates fall below 
                the configured threshold (90% by default). These alerts include specific recommendations for 
                improvement based on the current performance data.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DeliveryAnalyticsDemo;