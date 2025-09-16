import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import {
  RefreshCw,
  Filter,
  Database,
  TrendingUp,
  Package,
  DollarSign,
  Truck,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';

export default function SimpleDataFetchingDemo() {
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(30000);

  // Mock data for demonstration
  const mockData = {
    loadouts: {
      total: 150,
      loading: false,
      error: null,
      data: [
        { id: '1', loadoutNumber: 'L001', customer: { name: 'Customer A' }, status: 'delivered' },
        { id: '2', loadoutNumber: 'L002', customer: { name: 'Customer B' }, status: 'in_progress' },
      ]
    },
    analytics: {
      totalRevenue: 125000,
      onTimeRate: 0.85,
      topSKUs: 12,
      loading: false,
      isStale: false,
    },
    invoices: {
      total: 89,
      totalAmount: 125000,
      paidAmount: 98000,
      loading: false,
    },
    delivery: {
      totalDeliveries: 145,
      onTimeDeliveries: 123,
      averageTime: 2.3,
      loading: false,
    }
  };

  const handleRefreshAll = async () => {
    console.log('Refreshing all data...');
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Data Fetching & State Management Demo</h1>
          <p className="text-muted-foreground mt-2">
            Comprehensive demonstration of React Query integration, caching, and filter management
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center space-x-2">
            <Switch
              id="auto-refresh"
              checked={autoRefresh}
              onCheckedChange={setAutoRefresh}
            />
            <Label htmlFor="auto-refresh">Auto Refresh</Label>
          </div>
          <Button onClick={handleRefreshAll}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh All
          </Button>
        </div>
      </div>

      {/* Filter Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Dashboard Filters
            <Badge variant="secondary">2 active</Badge>
          </CardTitle>
          <CardDescription>
            Centralized filter state management with persistence and presets
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Quick Date Range</Label>
              <Input value="This Month" readOnly />
            </div>

            <div className="space-y-2">
              <Label>Customer ID</Label>
              <Input placeholder="Enter customer ID" />
            </div>

            <div className="space-y-2">
              <Label>Search</Label>
              <Input placeholder="Search loadouts..." />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Label>Filter Presets:</Label>
            <Button variant="outline" size="sm">Today</Button>
            <Button variant="outline" size="sm">This Week</Button>
            <Button variant="outline" size="sm">This Month</Button>
            <Button variant="outline" size="sm">Clear All</Button>
          </div>
        </CardContent>
      </Card>

      {/* Data Tabs */}
      <Tabs defaultValue="loadouts" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="loadouts" className="flex items-center gap-2">
            <Package className="w-4 h-4" />
            Loadouts
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Analytics
          </TabsTrigger>
          <TabsTrigger value="invoices" className="flex items-center gap-2">
            <DollarSign className="w-4 h-4" />
            Invoices
          </TabsTrigger>
          <TabsTrigger value="delivery" className="flex items-center gap-2">
            <Truck className="w-4 h-4" />
            Delivery
          </TabsTrigger>
        </TabsList>

        {/* Loadouts Tab */}
        <TabsContent value="loadouts" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Loadouts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{mockData.loadouts.total}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Status Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="capitalize">Delivered</span>
                    <span className="font-medium">85</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="capitalize">In Progress</span>
                    <span className="font-medium">45</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="capitalize">Created</span>
                    <span className="font-medium">20</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Cache Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Last Updated:</span>
                    <span>{new Date().toLocaleTimeString()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Status:</span>
                    <Badge variant="default">Fresh</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Loadouts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {mockData.loadouts.data.map((loadout) => (
                  <div key={loadout.id} className="flex items-center justify-between p-2 border rounded">
                    <div>
                      <span className="font-medium">{loadout.loadoutNumber}</span>
                      <span className="text-sm text-muted-foreground ml-2">
                        {loadout.customer.name}
                      </span>
                    </div>
                    <Badge variant={loadout.status === 'delivered' ? 'default' : 'secondary'}>
                      {loadout.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${mockData.analytics.totalRevenue.toLocaleString()}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">On-Time Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {(mockData.analytics.onTimeRate * 100).toFixed(1)}%
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Top SKUs</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {mockData.analytics.topSKUs}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Cache Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-sm">Fresh</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Invoices Tab */}
        <TabsContent value="invoices" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Invoices</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {mockData.invoices.total}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${mockData.invoices.totalAmount.toLocaleString()}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Paid Amount</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${mockData.invoices.paidAmount.toLocaleString()}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Delivery Tab */}
        <TabsContent value="delivery" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Deliveries</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {mockData.delivery.totalDeliveries}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">On-Time Deliveries</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {mockData.delivery.onTimeDeliveries}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Average Delivery Time</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {mockData.delivery.averageTime} days
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="w-5 h-5" />
            Data Fetching Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Refresh Interval (ms)</Label>
              <Input
                type="number"
                value={refreshInterval}
                onChange={(e) => setRefreshInterval(Number(e.target.value))}
                min="5000"
                step="5000"
              />
            </div>
            <div className="space-y-2">
              <Label>Auto Refresh</Label>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={autoRefresh}
                  onCheckedChange={setAutoRefresh}
                />
                <span className="text-sm text-muted-foreground">
                  {autoRefresh ? 'Enabled' : 'Disabled'}
                </span>
              </div>
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="font-medium">Loadouts</div>
              <div className="text-muted-foreground">Ready</div>
            </div>
            <div>
              <div className="font-medium">Analytics</div>
              <div className="text-muted-foreground">Ready</div>
            </div>
            <div>
              <div className="font-medium">Invoices</div>
              <div className="text-muted-foreground">Ready</div>
            </div>
            <div>
              <div className="font-medium">Delivery</div>
              <div className="text-muted-foreground">Ready</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}