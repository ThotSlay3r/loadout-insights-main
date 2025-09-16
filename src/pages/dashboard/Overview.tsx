import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { KPICard } from "@/components/shared/KPICard";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardMetrics, useRecentLoadouts, usePendingInvoices } from "@/hooks/useDashboardData";
import { LoadoutStatus, InvoiceStatus } from "@/lib/types";
import {
  Package,
  DollarSign,
  Clock,
  Truck,
  AlertTriangle,
  CheckCircle,
  Route,
  Users,
  Boxes,
  ShoppingCart,
  Target,
  Activity
} from "lucide-react";

const getStatusColor = (status: LoadoutStatus | InvoiceStatus) => {
  switch (status) {
    case LoadoutStatus.DELIVERED:
    case InvoiceStatus.PAID:
      return "bg-green-100 text-green-800";
    case LoadoutStatus.IN_PROGRESS:
    case InvoiceStatus.SENT:
      return "bg-blue-100 text-blue-800";
    case LoadoutStatus.CREATED:
    case InvoiceStatus.DRAFT:
      return "bg-gray-100 text-gray-800";
    case LoadoutStatus.CANCELLED:
    case InvoiceStatus.CANCELLED:
      return "bg-red-100 text-red-800";
    case InvoiceStatus.OVERDUE:
      return "bg-orange-100 text-orange-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

export const Overview = () => {
  const navigate = useNavigate();
  const { data: dashboardMetrics, isLoading: metricsLoading, error: metricsError } = useDashboardMetrics();
  const { data: recentLoadouts, isLoading: loadoutsLoading } = useRecentLoadouts();
  const { data: pendingInvoices, isLoading: invoicesLoading } = usePendingInvoices();

  if (metricsError) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="p-6">
            <div className="text-center text-red-600">
              <AlertTriangle className="h-12 w-12 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Error Loading Dashboard</h3>
              <p>Unable to load dashboard data. Please try again later.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Key Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {metricsLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-3 w-20" />
              </CardContent>
            </Card>
          ))
        ) : dashboardMetrics?.success && dashboardMetrics.data ? (
          <>
            <KPICard
              title="Total Loadouts"
              value={dashboardMetrics.data.totalLoadouts.toLocaleString()}
              change={12.5}
              trend="up"
              icon={Package}
              color="primary"
              onClick={() => navigate("/delivery")}
            />
            <KPICard
              title="Total Revenue"
              value={`$${(dashboardMetrics.data.totalRevenue / 1000).toFixed(0)}K`}
              change={8.3}
              trend="up"
              icon={DollarSign}
              color="success"
              onClick={() => navigate("/financial")}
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
            />
            <KPICard
              title="Delivered Loadouts"
              value={dashboardMetrics.data.deliveredLoadouts.toLocaleString()}
              change={15.7}
              trend="up"
              icon={Truck}
              color="primary"
            />
            <KPICard
              title="In Progress"
              value={dashboardMetrics.data.inProgressLoadouts.toLocaleString()}
              change={-8.1}
              trend="down"
              icon={Activity}
              color="warning"
              onClick={() => navigate("/delivery")}
            />
            <KPICard
              title="On-Time Delivery"
              value={dashboardMetrics.data.onTimeDeliveryRate}
              unit="%"
              change={2.4}
              trend="up"
              icon={CheckCircle}
              color="success"
              onClick={() => navigate("/performance")}
            />
          </>
        ) : null}
      </div>

      {/* Recent Loadouts and Pending Invoices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Package className="h-5 w-5" />
              <span>Recent Loadouts</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadoutsLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center justify-between p-3 border rounded">
                    <div className="space-y-1">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-3 w-32" />
                    </div>
                    <Skeleton className="h-6 w-16" />
                  </div>
                ))}
              </div>
            ) : recentLoadouts?.success && recentLoadouts.data ? (
              <div className="space-y-3">
                {recentLoadouts.data.slice(0, 5).map((loadout) => (
                  <div key={loadout.id} className="flex items-center justify-between p-3 border rounded hover:bg-gray-50">
                    <div>
                      <p className="font-medium">{loadout.loadoutNumber}</p>
                      <p className="text-sm text-gray-600">{loadout.customer.name}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(loadout.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge className={getStatusColor(loadout.status)}>
                      {loadout.status.replace('-', ' ')}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No recent loadouts found</p>
            )}
          </CardContent>
        </Card>

        {/* Pending Invoices */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5" />
              <span>Pending Invoices</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {invoicesLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center justify-between p-3 border rounded">
                    <div className="space-y-1">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                    <Skeleton className="h-6 w-16" />
                  </div>
                ))}
              </div>
            ) : pendingInvoices?.success && pendingInvoices.data ? (
              <div className="space-y-3">
                {pendingInvoices.data.slice(0, 5).map((invoice) => (
                  <div key={invoice.id} className="flex items-center justify-between p-3 border rounded hover:bg-gray-50">
                    <div>
                      <p className="font-medium">{invoice.invoiceNumber}</p>
                      <p className="text-sm text-gray-600">
                        ${invoice.totalAmount.toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-500">
                        Due: {new Date(invoice.dueDate).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge className={getStatusColor(invoice.status)}>
                      {invoice.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No pending invoices found</p>
            )}
          </CardContent>
        </Card>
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
            <Button 
              variant="outline" 
              className="h-16 flex-col"
              onClick={() => navigate("/performance")}
            >
              <Route className="h-5 w-5 mb-2" />
              Route Analysis
            </Button>
            <Button 
              variant="outline" 
              className="h-16 flex-col"
              onClick={() => navigate("/performance")}
            >
              <Users className="h-5 w-5 mb-2" />
              Salesman Report
            </Button>
            <Button 
              variant="outline" 
              className="h-16 flex-col"
              onClick={() => navigate("/inventory")}
            >
              <Boxes className="h-5 w-5 mb-2" />
              Inventory Status
            </Button>
            <Button 
              variant="outline" 
              className="h-16 flex-col"
              onClick={() => navigate("/financial")}
            >
              <ShoppingCart className="h-5 w-5 mb-2" />
              Settlement Review
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};