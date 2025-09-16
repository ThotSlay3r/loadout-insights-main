import { KPICard } from "@/components/shared/KPICard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, CheckCircle, Clock, ShoppingCart, TrendingUp, CreditCard } from "lucide-react";

export const Financial = () => {
  return (
    <div className="space-y-6">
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

      {/* Financial Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5" />
              <span>Revenue Breakdown</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { category: 'Product Sales', amount: 38200, percentage: 84.5 },
                { category: 'Service Charges', amount: 4800, percentage: 10.6 },
                { category: 'Late Fees', amount: 1500, percentage: 3.3 },
                { category: 'Other', amount: 700, percentage: 1.6 }
              ].map((item) => (
                <div key={item.category} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>{item.category}</span>
                    <div className="text-right">
                      <span className="font-semibold">${item.amount.toLocaleString()}</span>
                      <span className="text-muted-foreground ml-2">({item.percentage}%)</span>
                    </div>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full" 
                      style={{ width: `${item.percentage}%` }}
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
              <CreditCard className="h-5 w-5" />
              <span>Payment Status</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-success/5 rounded-lg">
                <span className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-success rounded-full"></div>
                  <span>Paid</span>
                </span>
                <div className="text-right">
                  <div className="font-semibold">$42.8K</div>
                  <div className="text-xs text-muted-foreground">94.7%</div>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-warning/5 rounded-lg">
                <span className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-warning rounded-full"></div>
                  <span>Pending</span>
                </span>
                <div className="text-right">
                  <div className="font-semibold">$1.8K</div>
                  <div className="text-xs text-muted-foreground">4.0%</div>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-destructive/5 rounded-lg">
                <span className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-destructive rounded-full"></div>
                  <span>Overdue</span>
                </span>
                <div className="text-right">
                  <div className="font-semibold">$0.6K</div>
                  <div className="text-xs text-muted-foreground">1.3%</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Financial Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Financial Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-6 bg-success/5 rounded-lg">
              <div className="text-3xl font-bold text-success">$1.24M</div>
              <div className="text-sm text-muted-foreground mt-1">Total Revenue</div>
              <div className="text-xs text-success mt-1">+12.5% from last month</div>
            </div>
            <div className="text-center p-6 bg-info/5 rounded-lg">
              <div className="text-3xl font-bold text-info">$1.18M</div>
              <div className="text-sm text-muted-foreground mt-1">Settled Amount</div>
              <div className="text-xs text-info mt-1">95.2% settlement rate</div>
            </div>
            <div className="text-center p-6 bg-warning/5 rounded-lg">
              <div className="text-3xl font-bold text-warning">$60K</div>
              <div className="text-sm text-muted-foreground mt-1">Outstanding</div>
              <div className="text-xs text-warning mt-1">4.8% of total revenue</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};