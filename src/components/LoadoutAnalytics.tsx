import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Truck,
  Package,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Users,
  MapPin,
  Calendar,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle,
  XCircle,
  Clock,
  Route,
  Target,
  AlertCircle,
  ShoppingCart,
  Boxes
} from "lucide-react";

// Mock data - replace with actual API calls
const mockKPIs = {
  overview: {
    totalLoadouts: 2847,
    totalRevenue: 1245000,
    avgDeliveryTime: 4.2,
    vehicleUtilization: 87.5,
    shortageRate: 3.2,
    onTimeDelivery: 94.8
  },
  trends: {
    revenueGrowth: 12.5,
    deliveryImprovement: 8.3,
    shortageReduction: -15.2,
    utilizationIncrease: 5.7
  },
  alerts: [
    {
      id: 1,
      type: "warning",
      title: "High Shortage Rate in Route R101",
      message: "Shortage rate of 8.5% detected in Route R101. Immediate attention required.",
      priority: "high",
      time: "2 hours ago"
    },
    {
      id: 2,
      type: "info",
      title: "Vehicle V203 Due for Maintenance",
      message: "Vehicle V203 has completed 95% of scheduled runs and requires maintenance.",
      priority: "medium",
      time: "4 hours ago"
    },
    {
      id: 3,
      type: "success",
      title: "Route R045 Exceeds Performance Target",
      message: "Route R045 achieved 98.5% on-time delivery rate this week.",
      priority: "low",
      time: "1 day ago"
    }
  ]
};

export const LoadoutAnalytics = () => {
  const [selectedTimeframe, setSelectedTimeframe] = useState("7d");
  const [activeTab, setActiveTab] = useState("overview");

  const KPICard = ({ 
    title, 
    value, 
    unit, 
    change, 
    trend, 
    icon: Icon, 
    color = "primary",
    onClick 
  }: {
    title: string;
    value: number | string;
    unit?: string;
    change?: number;
    trend?: "up" | "down";
    icon: any;
    color?: "primary" | "success" | "warning" | "info";
    onClick?: () => void;
  }) => (
    <Card 
      className={`hover:shadow-medium transition-all duration-200 cursor-pointer group ${
        onClick ? 'hover:scale-105' : ''
      }`}
      onClick={onClick}
    >
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg bg-${color}/10`}>
              <Icon className={`h-5 w-5 text-${color}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">{title}</p>
              <div className="flex items-center space-x-1">
                <p className="text-2xl font-bold">{value}</p>
                {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
              </div>
            </div>
          </div>
          {change && (
            <div className={`flex items-center space-x-1 ${
              trend === 'up' ? 'text-success' : 'text-destructive'
            }`}>
              {trend === 'up' ? 
                <ArrowUpRight className="h-4 w-4" /> : 
                <ArrowDownRight className="h-4 w-4" />
              }
              <span className="text-sm font-medium">{Math.abs(change)}%</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  const AlertBanner = ({ alert }: { alert: any }) => (
    <Alert className={`border-l-4 ${
      alert.type === 'warning' ? 'border-l-warning bg-warning/5' :
      alert.type === 'success' ? 'border-l-success bg-success/5' :
      'border-l-info bg-info/5'
    }`}>
      <AlertCircle className="h-4 w-4" />
      <AlertTitle className="flex items-center justify-between">
        {alert.title}
        <Badge variant={alert.priority === 'high' ? 'destructive' : 
                       alert.priority === 'medium' ? 'default' : 'secondary'}>
          {alert.priority}
        </Badge>
      </AlertTitle>
      <AlertDescription>
        {alert.message}
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs text-muted-foreground">{alert.time}</span>
          <Button size="sm" variant="outline">View Details</Button>
        </div>
      </AlertDescription>
    </Alert>
  );

  return (
    <div className="min-h-screen bg-background p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Loadout Analytics Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Real-time insights into your logistics operations
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm">
            <Calendar className="h-4 w-4 mr-2" />
            Last 7 days
          </Button>
          <Button size="sm">
            <BarChart3 className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Critical Alerts */}
      <div className="grid gap-4">
        {mockKPIs.alerts.filter(alert => alert.priority === 'high').map(alert => (
          <AlertBanner key={alert.id} alert={alert} />
        ))}
      </div>

      {/* Main Analytics Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="delivery">Delivery</TabsTrigger>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
          <TabsTrigger value="financial">Financial</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Performance Indicators */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <KPICard
              title="Total Loadouts"
              value={mockKPIs.overview.totalLoadouts.toLocaleString()}
              change={mockKPIs.trends.revenueGrowth}
              trend="up"
              icon={Package}
              color="primary"
              onClick={() => setActiveTab("delivery")}
            />
            <KPICard
              title="Total Revenue"
              value={`$${(mockKPIs.overview.totalRevenue / 1000).toFixed(0)}K`}
              change={mockKPIs.trends.revenueGrowth}
              trend="up"
              icon={DollarSign}
              color="success"
              onClick={() => setActiveTab("financial")}
            />
            <KPICard
              title="Avg Delivery Time"
              value={mockKPIs.overview.avgDeliveryTime}
              unit="hours"
              change={mockKPIs.trends.deliveryImprovement}
              trend="down"
              icon={Clock}
              color="info"
              onClick={() => setActiveTab("delivery")}
            />
            <KPICard
              title="Vehicle Utilization"
              value={mockKPIs.overview.vehicleUtilization}
              unit="%"
              change={mockKPIs.trends.utilizationIncrease}
              trend="up"
              icon={Truck}
              color="primary"
            />
            <KPICard
              title="Shortage Rate"
              value={mockKPIs.overview.shortageRate}
              unit="%"
              change={mockKPIs.trends.shortageReduction}
              trend="down"
              icon={AlertTriangle}
              color="warning"
              onClick={() => setActiveTab("inventory")}
            />
            <KPICard
              title="On-Time Delivery"
              value={mockKPIs.overview.onTimeDelivery}
              unit="%"
              change={mockKPIs.trends.deliveryImprovement}
              trend="up"
              icon={CheckCircle}
              color="success"
              onClick={() => setActiveTab("performance")}
            />
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5" />
                <span>Quick Actions</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button variant="outline" className="h-16 flex-col">
                  <Route className="h-5 w-5 mb-2" />
                  Route Analysis
                </Button>
                <Button variant="outline" className="h-16 flex-col">
                  <Users className="h-5 w-5 mb-2" />
                  Salesman Report
                </Button>
                <Button variant="outline" className="h-16 flex-col">
                  <Boxes className="h-5 w-5 mb-2" />
                  Inventory Status
                </Button>
                <Button variant="outline" className="h-16 flex-col">
                  <ShoppingCart className="h-5 w-5 mb-2" />
                  Settlement Review
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="delivery" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Delivery Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-success/5 rounded-lg">
                    <div className="text-2xl font-bold text-success">94.8%</div>
                    <div className="text-sm text-muted-foreground">On-Time Rate</div>
                  </div>
                  <div className="text-center p-4 bg-info/5 rounded-lg">
                    <div className="text-2xl font-bold text-info">4.2h</div>
                    <div className="text-sm text-muted-foreground">Avg Time</div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Route Efficiency</span>
                    <span>87%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="bg-primary h-2 rounded-full" style={{ width: '87%' }}></div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Vehicle Status Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-success rounded-full"></div>
                      <span>Active Deliveries</span>
                    </span>
                    <span className="font-semibold">42</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-warning rounded-full"></div>
                      <span>In Transit</span>
                    </span>
                    <span className="font-semibold">18</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-muted rounded-full"></div>
                      <span>Available</span>
                    </span>
                    <span className="font-semibold">7</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="inventory" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <KPICard
              title="Total SKUs"
              value="1,247"
              icon={Boxes}
              color="primary"
            />
            <KPICard
              title="Stock Shortage"
              value="3.2%"
              change={15.2}
              trend="down"
              icon={AlertTriangle}
              color="warning"
            />
            <KPICard
              title="Return Rate"
              value="2.1%"
              change={5.3}
              trend="down"
              icon={XCircle}
              color="info"
            />
          </div>
        </TabsContent>

        <TabsContent value="financial" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <KPICard
              title="Daily Revenue"
              value="$45.2K"
              change={8.5}
              trend="up"
              icon={DollarSign}
              color="success"
            />
            <KPICard
              title="Settlement Amount"
              value="$42.8K"
              change={6.2}
              trend="up"
              icon={CheckCircle}
              color="success"
            />
            <KPICard
              title="Outstanding"
              value="$2.4K"
              change={12.1}
              trend="down"
              icon={Clock}
              color="warning"
            />
            <KPICard
              title="Average Order"
              value="$435"
              change={3.7}
              trend="up"
              icon={ShoppingCart}
              color="info"
            />
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Top Performing Routes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {['R001', 'R023', 'R045', 'R089'].map((route, index) => (
                    <div key={route} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full bg-gradient-primary text-white flex items-center justify-center text-sm font-bold`}>
                          {index + 1}
                        </div>
                        <span className="font-medium">{route}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold text-success">98.{5 - index}%</div>
                        <div className="text-xs text-muted-foreground">Success Rate</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Salesman Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {['John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Wilson'].map((name, index) => (
                    <div key={name} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-accent text-white flex items-center justify-center text-sm font-bold">
                          {name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <span className="font-medium">{name}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold">${(45 - index * 3).toFixed(1)}K</div>
                        <div className="text-xs text-muted-foreground">Revenue</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Additional Alerts */}
      <div className="grid gap-4">
        {mockKPIs.alerts.filter(alert => alert.priority !== 'high').map(alert => (
          <AlertBanner key={alert.id} alert={alert} />
        ))}
      </div>
    </div>
  );
};