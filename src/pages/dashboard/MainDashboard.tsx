import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { KPICard } from "@/components/shared/KPICard";
import { useDashboardMetrics } from "@/hooks/useDashboardData";
import {
    Package,
    DollarSign,
    Clock,
    Truck,
    BarChart3,
    PieChart,
    Table,
    RefreshCw
} from "lucide-react";

type DashboardView = "overview" | "analytics" | "reports";

export const MainDashboard = () => {
    const navigate = useNavigate();
    const [activeView, setActiveView] = useState<DashboardView>("overview");
    
    // Data hooks - using only the working hook for now
    const { data: dashboardMetrics, isLoading: metricsLoading, refetch: refetchMetrics } = useDashboardMetrics();

    // Refresh all data
    const refreshDashboard = () => {
        refetchMetrics();
    };

    return (
        <div className="space-y-6">
            {/* Dashboard Header */}
            <div className="flex flex-col space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
                    <div>
                        <h1 className="text-2xl font-bold">Loadout Dashboard</h1>
                        <p className="text-muted-foreground">
                            Comprehensive analytics and insights for your loadout operations
                        </p>
                    </div>

                    <div className="flex items-center space-x-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={refreshDashboard}
                            disabled={metricsLoading}
                        >
                            <RefreshCw className={`h-4 w-4 mr-2 ${metricsLoading ? 'animate-spin' : ''}`} />
                            Refresh
                        </Button>
                    </div>
                </div>
            </div>

            {/* Dashboard Content */}
            <Tabs value={activeView} onValueChange={(value) => setActiveView(value as DashboardView)}>
                <TabsList className="grid w-full grid-cols-3 mb-6">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="analytics">Analytics</TabsTrigger>
                    <TabsTrigger value="reports">Reports</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-8">
                    {/* KPI Section */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <BarChart3 className="h-5 w-5" />
                                <span>Key Performance Indicators</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                {dashboardMetrics?.success && dashboardMetrics.data ? (
                                    <>
                                        <KPICard
                                            title="Total Loadouts"
                                            value={dashboardMetrics.data.totalLoadouts.toLocaleString()}
                                            change={12.5}
                                            trend="up"
                                            icon={Package}
                                            color="primary"
                                            onClick={() => navigate("/delivery")}
                                            loading={metricsLoading}
                                        />
                                        <KPICard
                                            title="Total Revenue"
                                            value={`$${(dashboardMetrics.data.totalRevenue / 1000).toFixed(0)}K`}
                                            change={8.3}
                                            trend="up"
                                            icon={DollarSign}
                                            color="success"
                                            onClick={() => navigate("/financial")}
                                            loading={metricsLoading}
                                        />
                                        <KPICard
                                            title="Avg Delivery Time"
                                            value={dashboardMetrics.data.averageDeliveryTime}
                                            unit="days"
                                            change={-5.2}
                                            trend="down"
                                            icon={Clock}
                                            color="info"
                                            onClick={() => navigate("/delivery")}
                                            loading={metricsLoading}
                                        />
                                        <KPICard
                                            title="On-Time Delivery"
                                            value={dashboardMetrics.data.onTimeDeliveryRate}
                                            unit="%"
                                            change={2.4}
                                            trend="up"
                                            icon={Truck}
                                            color="success"
                                            onClick={() => navigate("/performance")}
                                            loading={metricsLoading}
                                        />
                                    </>
                                ) : (
                                    // Loading state
                                    Array.from({ length: 4 }).map((_, i) => (
                                        <div key={i} className="h-32 bg-gray-100 rounded-lg animate-pulse" />
                                    ))
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Quick Actions */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Quick Actions</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <Button
                                    variant="outline"
                                    className="h-16 flex-col"
                                    onClick={() => navigate("/delivery")}
                                >
                                    <Truck className="h-5 w-5 mb-2" />
                                    Delivery Analytics
                                </Button>
                                <Button
                                    variant="outline"
                                    className="h-16 flex-col"
                                    onClick={() => navigate("/financial")}
                                >
                                    <DollarSign className="h-5 w-5 mb-2" />
                                    Financial Reports
                                </Button>
                                <Button
                                    variant="outline"
                                    className="h-16 flex-col"
                                    onClick={() => navigate("/inventory")}
                                >
                                    <Package className="h-5 w-5 mb-2" />
                                    Inventory Status
                                </Button>
                                <Button
                                    variant="outline"
                                    className="h-16 flex-col"
                                    onClick={() => navigate("/performance")}
                                >
                                    <BarChart3 className="h-5 w-5 mb-2" />
                                    Performance
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="analytics" className="space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <PieChart className="h-5 w-5" />
                                <span>Analytics & Insights</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-center py-8">
                                <p className="text-muted-foreground">
                                    Analytics components will be displayed here.
                                </p>
                                <p className="text-sm text-muted-foreground mt-2">
                                    Navigate to individual demo pages to see chart components.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="reports" className="space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center space-x-2">
                                <Table className="h-5 w-5" />
                                <span>Reports & Tables</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-center py-8">
                                <p className="text-muted-foreground">
                                    Report components will be displayed here.
                                </p>
                                <p className="text-sm text-muted-foreground mt-2">
                                    Navigate to individual demo pages to see table components.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
};