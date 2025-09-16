import React from 'react';
import { Link } from 'react-router-dom';
import { LoadoutStatusChart } from '@/components/dashboard/LoadoutStatusChart';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RefreshCw, Calendar, Filter, ArrowLeft, ArrowRight, BarChart3, Zap, Table, FileText, Truck } from 'lucide-react';
import { LoadoutStatus, LoadoutStatusData } from '@/lib/types';

// Demo data with different scenarios
const demoStatusData: LoadoutStatusData[] = [
  {
    status: LoadoutStatus.DELIVERED,
    count: 142,
    percentage: 91.0,
    trend: 5.2,
  },
  {
    status: LoadoutStatus.IN_PROGRESS,
    count: 12,
    percentage: 7.7,
    trend: -1.8,
  },
  {
    status: LoadoutStatus.CREATED,
    count: 2,
    percentage: 1.3,
    trend: -3.4,
  },
];

const smallDataset: LoadoutStatusData[] = [
  {
    status: LoadoutStatus.DELIVERED,
    count: 5,
    percentage: 83.3,
    trend: 12.5,
  },
  {
    status: LoadoutStatus.IN_PROGRESS,
    count: 1,
    percentage: 16.7,
    trend: -8.2,
  },
];

const emptyDataset: LoadoutStatusData[] = [];

const balancedDataset: LoadoutStatusData[] = [
  {
    status: LoadoutStatus.DELIVERED,
    count: 25,
    percentage: 25.0,
    trend: 2.1,
  },
  {
    status: LoadoutStatus.IN_PROGRESS,
    count: 30,
    percentage: 30.0,
    trend: 5.8,
  },
  {
    status: LoadoutStatus.CREATED,
    count: 35,
    percentage: 35.0,
    trend: -1.2,
  },
  {
    status: LoadoutStatus.CANCELLED,
    count: 10,
    percentage: 10.0,
    trend: -3.5,
  },
];

export const LoadoutStatusDemo: React.FC = () => {
  const [selectedDataset, setSelectedDataset] = React.useState<'normal' | 'small' | 'empty' | 'balanced'>('normal');
  const [refreshKey, setRefreshKey] = React.useState(0);

  const getCurrentData = () => {
    switch (selectedDataset) {
      case 'small':
        return smallDataset;
      case 'empty':
        return emptyDataset;
      case 'balanced':
        return balancedDataset;
      default:
        return demoStatusData;
    }
  };

  const handleStatusClick = (status: string) => {
    console.log('Status clicked:', status);
    // In a real app, this might navigate to a filtered view or show details
  };

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  const timeRange = {
    start: new Date('2024-01-01'),
    end: new Date('2024-01-31'),
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex flex-col space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Loadout Status Analytics Demo</h1>
            <p className="text-muted-foreground mt-2">
              Interactive demonstration of the LoadoutStatusChart component with various data scenarios
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={handleRefresh} variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Navigation between demo pages */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Demo Navigation</CardTitle>
            <CardDescription>
              Explore other demo pages to see different components in action
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline" size="sm">
                <Link to="/kpi-demo" className="flex items-center gap-2">
                  <Zap className="h-4 w-4" />
                  KPI Demo
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link to="/custom-kpi-demo" className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  Custom KPI Demo
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link to="/top-skus-demo" className="flex items-center gap-2">
                  <Table className="h-4 w-4" />
                  Top SKUs Demo
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link to="/invoice-metrics-demo" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Invoice Metrics Demo
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link to="/delivery-analytics-demo" className="flex items-center gap-2">
                  <Truck className="h-4 w-4" />
                  Delivery Analytics Demo
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link to="/" className="flex items-center gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Back to Dashboard
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Dataset Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Demo Controls</CardTitle>
            <CardDescription>
              Switch between different data scenarios to see how the chart handles various cases
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={selectedDataset === 'normal' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedDataset('normal')}
              >
                Normal Dataset
              </Button>
              <Button
                variant={selectedDataset === 'small' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedDataset('small')}
              >
                Small Dataset
              </Button>
              <Button
                variant={selectedDataset === 'balanced' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedDataset('balanced')}
              >
                Balanced Dataset
              </Button>
              <Button
                variant={selectedDataset === 'empty' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedDataset('empty')}
              >
                Empty Dataset
              </Button>
            </div>
            
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge variant="secondary" className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                January 2024
              </Badge>
              <Badge variant="secondary" className="flex items-center gap-1">
                <Filter className="h-3 w-3" />
                All Regions
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LoadoutStatusChart
          key={`donut-${refreshKey}`}
          data={getCurrentData()}
          chartType="donut"
          showTrends={true}
          timeRange={timeRange}
          onStatusClick={handleStatusClick}
        />
        
        <LoadoutStatusChart
          key={`bar-${refreshKey}`}
          data={getCurrentData()}
          chartType="bar"
          showTrends={true}
          timeRange={timeRange}
          onStatusClick={handleStatusClick}
        />
      </div>

      {/* Chart without trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LoadoutStatusChart
          key={`no-trends-donut-${refreshKey}`}
          data={getCurrentData()}
          chartType="donut"
          showTrends={false}
          onStatusClick={handleStatusClick}
        />
        
        <LoadoutStatusChart
          key={`no-trends-bar-${refreshKey}`}
          data={getCurrentData()}
          chartType="bar"
          showTrends={false}
          onStatusClick={handleStatusClick}
        />
      </div>

      {/* Data Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Current Dataset Summary</CardTitle>
          <CardDescription>
            Overview of the currently selected dataset
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {getCurrentData().map((item) => (
              <div key={item.status} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium capitalize">
                    {item.status.replace('-', ' ')}
                  </h4>
                  <Badge variant={item.trend > 0 ? 'default' : item.trend < 0 ? 'destructive' : 'secondary'}>
                    {item.trend > 0 ? '+' : ''}{item.trend.toFixed(1)}%
                  </Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-2xl font-bold">{item.count}</p>
                  <p className="text-sm text-muted-foreground">
                    {item.percentage.toFixed(1)}% of total
                  </p>
                </div>
              </div>
            ))}
          </div>
          
          {getCurrentData().length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No data available in the selected dataset</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Feature Highlights */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Component Features</CardTitle>
          <CardDescription>
            Key features demonstrated in this LoadoutStatusChart component
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-medium">Interactive Features</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Click chart segments to trigger actions</li>
                <li>• Toggle between donut and bar chart views</li>
                <li>• Hover tooltips with detailed information</li>
                <li>• Responsive design for all screen sizes</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium">Data Handling</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Graceful empty state handling</li>
                <li>• Trend indicators with color coding</li>
                <li>• Percentage and count display</li>
                <li>• Time range filtering support</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LoadoutStatusDemo;