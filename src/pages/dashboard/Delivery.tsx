import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const Delivery = () => {
  return (
    <div className="space-y-6">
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

      {/* Additional delivery analytics content */}
      <Card>
        <CardHeader>
          <CardTitle>Delivery Timeline Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-6 bg-primary/5 rounded-lg">
              <div className="text-3xl font-bold text-primary">156</div>
              <div className="text-sm text-muted-foreground mt-1">Completed Today</div>
            </div>
            <div className="text-center p-6 bg-warning/5 rounded-lg">
              <div className="text-3xl font-bold text-warning">23</div>
              <div className="text-sm text-muted-foreground mt-1">Delayed</div>
            </div>
            <div className="text-center p-6 bg-info/5 rounded-lg">
              <div className="text-3xl font-bold text-info">89</div>
              <div className="text-sm text-muted-foreground mt-1">Scheduled</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};