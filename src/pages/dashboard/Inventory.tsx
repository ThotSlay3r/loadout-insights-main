import { KPICard } from "@/components/shared/KPICard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Boxes, AlertTriangle, XCircle, Package, TrendingDown, BarChart3 } from "lucide-react";

export const Inventory = () => {
  return (
    <div className="space-y-6">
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

      {/* Inventory Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Package className="h-5 w-5" />
              <span>Stock Levels by Category</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {['Beverages', 'Snacks', 'Dairy', 'Frozen', 'Others'].map((category, index) => (
                <div key={category} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>{category}</span>
                    <span>{95 - index * 5}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        95 - index * 5 > 80 ? 'bg-success' : 
                        95 - index * 5 > 50 ? 'bg-warning' : 'bg-destructive'
                      }`} 
                      style={{ width: `${95 - index * 5}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingDown className="h-5 w-5" />
              <span>Shortage Analysis</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { sku: 'BEV001', name: 'Coca Cola 500ml', shortage: 12.5 },
                { sku: 'SNK045', name: 'Lays Chips 40g', shortage: 8.3 },
                { sku: 'DAY023', name: 'Fresh Milk 1L', shortage: 6.7 },
                { sku: 'FRZ089', name: 'Ice Cream 500ml', shortage: 4.2 }
              ].map((item) => (
                <div key={item.sku} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <div>
                    <div className="font-medium">{item.name}</div>
                    <div className="text-xs text-muted-foreground">{item.sku}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-warning">{item.shortage}%</div>
                    <div className="text-xs text-muted-foreground">Shortage</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Inventory Trends */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5" />
            <span>Inventory Movement Trends</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-primary/5 rounded-lg">
              <div className="text-2xl font-bold text-primary">2,847</div>
              <div className="text-sm text-muted-foreground">Items Dispatched</div>
            </div>
            <div className="text-center p-4 bg-success/5 rounded-lg">
              <div className="text-2xl font-bold text-success">2,695</div>
              <div className="text-sm text-muted-foreground">Items Delivered</div>
            </div>
            <div className="text-center p-4 bg-warning/5 rounded-lg">
              <div className="text-2xl font-bold text-warning">91</div>
              <div className="text-sm text-muted-foreground">Items Returned</div>
            </div>
            <div className="text-center p-4 bg-destructive/5 rounded-lg">
              <div className="text-2xl font-bold text-destructive">61</div>
              <div className="text-sm text-muted-foreground">Items Lost</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};