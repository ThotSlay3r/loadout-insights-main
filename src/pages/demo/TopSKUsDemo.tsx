import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { TopSKUsTable } from '@/components/dashboard/TopSKUsTable';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RefreshCw, Database, TrendingUp, Package, ArrowLeft, Zap, BarChart3, PieChart, FileText, Truck } from 'lucide-react';
import { SKUPerformance } from '@/lib/types/analytics';

// Extended mock data for comprehensive demo
const generateMockSKUData = (count: number): SKUPerformance[] => {
  const categories = ['Electronics', 'Tools', 'Office', 'Industrial', 'Medical', 'Automotive'];
  const prefixes = ['WDG', 'GAD', 'TOL', 'SUP', 'EQP', 'MED', 'AUTO', 'IND'];
  const productTypes = [
    'Pro', 'Deluxe', 'Standard', 'Premium', 'Basic', 'Advanced', 'Elite', 'Essential',
    'Professional', 'Commercial', 'Industrial', 'Heavy Duty', 'Compact', 'Portable'
  ];
  const productNames = [
    'Widget', 'Gadget', 'Tool', 'Device', 'Equipment', 'Instrument', 'Component', 'Assembly',
    'Kit', 'Set', 'Bundle', 'Package', 'System', 'Unit', 'Module', 'Accessory'
  ];

  return Array.from({ length: count }, (_, i) => {
    const category = categories[i % categories.length];
    const prefix = prefixes[i % prefixes.length];
    const productType = productTypes[Math.floor(Math.random() * productTypes.length)];
    const productName = productNames[Math.floor(Math.random() * productNames.length)];
    
    const baseQuantity = Math.floor(Math.random() * 5000) + 100;
    const baseFrequency = Math.floor(Math.random() * 50) + 5;
    const unitPrice = Math.random() * 500 + 10;
    
    return {
      sku: `${prefix}-${(i + 1).toString().padStart(3, '0')}`,
      name: `${productType} ${productName} ${category === 'Electronics' ? 'Pro' : category === 'Tools' ? 'Set' : 'Bundle'}`,
      deliveredQuantity: baseQuantity,
      deliveryFrequency: baseFrequency,
      revenue: baseQuantity * unitPrice,
      trend: (Math.random() - 0.5) * 30, // -15% to +15%
      category
    };
  }).sort((a, b) => b.revenue - a.revenue); // Sort by revenue descending
};

const smallDataset = generateMockSKUData(15);
const mediumDataset = generateMockSKUData(50);
const largeDataset = generateMockSKUData(200);

export default function TopSKUsDemo() {
  const [currentDataset, setCurrentDataset] = useState<'small' | 'medium' | 'large'>('medium');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const datasets = {
    small: smallDataset,
    medium: mediumDataset,
    large: largeDataset
  };

  const currentData = datasets[currentDataset];

  const handleRefresh = async () => {
    setLoading(true);
    setError(null);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setLoading(false);
  };

  const handleError = () => {
    setError('Failed to load SKU performance data. Please try again.');
  };

  const clearError = () => {
    setError(null);
  };

  const getDatasetStats = (data: SKUPerformance[]) => {
    const totalRevenue = data.reduce((sum, sku) => sum + sku.revenue, 0);
    const totalQuantity = data.reduce((sum, sku) => sum + sku.deliveredQuantity, 0);
    const avgTrend = data.reduce((sum, sku) => sum + sku.trend, 0) / data.length;
    const categories = new Set(data.map(sku => sku.category)).size;
    
    return {
      totalRevenue,
      totalQuantity,
      avgTrend,
      categories,
      count: data.length
    };
  };

  const stats = getDatasetStats(currentData);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Top SKUs Performance Demo</h1>
            <p className="text-gray-600 mt-2">
              Interactive demonstration of the TopSKUsTable component with sorting, filtering, and pagination
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              onClick={handleRefresh}
              disabled={loading}
              variant="outline"
              size="sm"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              onClick={error ? clearError : handleError}
              variant={error ? "default" : "destructive"}
              size="sm"
            >
              {error ? 'Clear Error' : 'Simulate Error'}
            </Button>
          </div>
        </div>

        {/* Dataset Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-blue-500" />
                <div>
                  <p className="text-sm text-gray-600">Total SKUs</p>
                  <p className="text-2xl font-bold">{stats.count}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-green-500" />
                <div>
                  <p className="text-sm text-gray-600">Total Revenue</p>
                  <p className="text-2xl font-bold">
                    ${(stats.totalRevenue / 1000000).toFixed(1)}M
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-purple-500" />
                <div>
                  <p className="text-sm text-gray-600">Total Quantity</p>
                  <p className="text-2xl font-bold">
                    {(stats.totalQuantity / 1000).toFixed(0)}K
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <TrendingUp className={`h-4 w-4 ${stats.avgTrend >= 0 ? 'text-green-500' : 'text-red-500'}`} />
                <div>
                  <p className="text-sm text-gray-600">Avg Trend</p>
                  <p className={`text-2xl font-bold ${stats.avgTrend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {stats.avgTrend >= 0 ? '+' : ''}{stats.avgTrend.toFixed(1)}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-xs">
                  {stats.categories} Categories
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Tabs value={currentDataset} onValueChange={(value) => setCurrentDataset(value as any)}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <TabsList>
            <TabsTrigger value="small">Small Dataset (15 items)</TabsTrigger>
            <TabsTrigger value="medium">Medium Dataset (50 items)</TabsTrigger>
            <TabsTrigger value="large">Large Dataset (200 items)</TabsTrigger>
          </TabsList>
          
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span>Dataset:</span>
            <Badge variant="outline">
              {currentDataset.charAt(0).toUpperCase() + currentDataset.slice(1)}
            </Badge>
          </div>
        </div>

        <TabsContent value="small" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Small Dataset Demo</CardTitle>
              <p className="text-sm text-gray-600">
                Perfect for testing basic functionality with minimal data. Shows how the component handles
                small datasets and empty states.
              </p>
            </CardHeader>
            <CardContent>
              <TopSKUsTable 
                data={smallDataset} 
                loading={loading} 
                error={error} 
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="medium" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Medium Dataset Demo</CardTitle>
              <p className="text-sm text-gray-600">
                Demonstrates pagination, sorting, and filtering with a moderate amount of data.
                Good for testing performance and user interactions.
              </p>
            </CardHeader>
            <CardContent>
              <TopSKUsTable 
                data={mediumDataset} 
                loading={loading} 
                error={error} 
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="large" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Large Dataset Demo</CardTitle>
              <p className="text-sm text-gray-600">
                Tests component performance with a large dataset. Showcases pagination efficiency,
                search performance, and responsive design under load.
              </p>
            </CardHeader>
            <CardContent>
              <TopSKUsTable 
                data={largeDataset} 
                loading={loading} 
                error={error} 
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Feature Showcase */}
      <Card>
        <CardHeader>
          <CardTitle>Component Features</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <h4 className="font-semibold mb-2">🔍 Search & Filter</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Search by SKU or product name</li>
                <li>• Filter by category</li>
                <li>• Case-insensitive search</li>
                <li>• Real-time filtering</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">📊 Sorting</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Sort by any column</li>
                <li>• Toggle ascending/descending</li>
                <li>• Visual sort indicators</li>
                <li>• Maintains sort state</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">📄 Pagination</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Configurable page sizes</li>
                <li>• Page navigation controls</li>
                <li>• Smart page number display</li>
                <li>• Results count display</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">📱 Responsive Design</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Mobile-optimized layout</li>
                <li>• Horizontal scroll for tables</li>
                <li>• Flexible filter controls</li>
                <li>• Touch-friendly interactions</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">🎨 Visual Indicators</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Trend arrows and colors</li>
                <li>• Category badges</li>
                <li>• Currency formatting</li>
                <li>• Number formatting</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">⚡ Performance</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Efficient data processing</li>
                <li>• Memoized calculations</li>
                <li>• Loading states</li>
                <li>• Error handling</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Demo Navigation */}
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
              <Link to="/loadout-status-demo" className="flex items-center gap-2">
                <PieChart className="h-4 w-4" />
                Status Chart Demo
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
    </div>
  );
}