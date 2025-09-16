import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Award, TrendingUp, Users } from "lucide-react";

export const Performance = () => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Award className="h-5 w-5" />
              <span>Top Performing Routes</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {['R001', 'R023', 'R045', 'R089'].map((route, index) => (
                <div key={route} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-primary text-white flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <div className="font-medium">{route}</div>
                      <div className="text-xs text-muted-foreground">Route Code</div>
                    </div>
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
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <span>Salesrep Performance</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { name: 'John Doe', id: 'S001', revenue: 45.2, rating: 4.9 },
                { name: 'Jane Smith', id: 'S002', revenue: 42.8, rating: 4.8 },
                { name: 'Mike Johnson', id: 'S003', revenue: 39.5, rating: 4.7 },
                { name: 'Sarah Wilson', id: 'S004', revenue: 36.3, rating: 4.6 }
              ].map((person) => (
                <div key={person.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-accent text-white flex items-center justify-center text-sm font-bold">
                      {person.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <div className="font-medium">{person.name}</div>
                      <div className="text-xs text-muted-foreground">{person.id}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold">${person.revenue}K</div>
                    <div className="flex items-center space-x-1">
                      <Star className="h-3 w-3 text-warning fill-current" />
                      <span className="text-xs text-muted-foreground">{person.rating}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5" />
            <span>Performance Metrics Overview</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center p-4 bg-primary/5 rounded-lg">
              <div className="text-2xl font-bold text-primary">98.2%</div>
              <div className="text-sm text-muted-foreground">Route Efficiency</div>
              <Badge variant="secondary" className="mt-2">+2.3%</Badge>
            </div>
            <div className="text-center p-4 bg-success/5 rounded-lg">
              <div className="text-2xl font-bold text-success">4.7</div>
              <div className="text-sm text-muted-foreground">Avg Rating</div>
              <Badge variant="secondary" className="mt-2">+0.2</Badge>
            </div>
            <div className="text-center p-4 bg-info/5 rounded-lg">
              <div className="text-2xl font-bold text-info">156</div>
              <div className="text-sm text-muted-foreground">Deliveries/Day</div>
              <Badge variant="secondary" className="mt-2">+12</Badge>
            </div>
            <div className="text-center p-4 bg-warning/5 rounded-lg">
              <div className="text-2xl font-bold text-warning">3.2m</div>
              <div className="text-sm text-muted-foreground">Avg Response</div>
              <Badge variant="secondary" className="mt-2">-0.5m</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Performance Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Route Performance Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { metric: 'On-Time Delivery', current: 94.8, target: 95.0, trend: 'up' },
                { metric: 'Customer Satisfaction', current: 4.7, target: 4.8, trend: 'up' },
                { metric: 'Fuel Efficiency', current: 87.3, target: 85.0, trend: 'up' },
                { metric: 'Return Rate', current: 2.1, target: 2.5, trend: 'down' }
              ].map((item) => (
                <div key={item.metric} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>{item.metric}</span>
                    <span className={`font-semibold ${
                      item.current >= item.target ? 'text-success' : 'text-warning'
                    }`}>
                      {item.current}% / {item.target}%
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        item.current >= item.target ? 'bg-success' : 'bg-warning'
                      }`} 
                      style={{ width: `${Math.min((item.current / item.target) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Team Achievement Levels</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { level: 'Gold', count: 8, description: 'Exceeded all targets' },
                { level: 'Silver', count: 15, description: 'Met most targets' },
                { level: 'Bronze', count: 12, description: 'Met basic targets' },
                { level: 'Developing', count: 3, description: 'Needs improvement' }
              ].map((achievement) => (
                <div key={achievement.level} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-4 h-4 rounded-full ${
                      achievement.level === 'Gold' ? 'bg-yellow-500' :
                      achievement.level === 'Silver' ? 'bg-gray-400' :
                      achievement.level === 'Bronze' ? 'bg-amber-600' : 'bg-muted'
                    }`}></div>
                    <div>
                      <div className="font-medium">{achievement.level}</div>
                      <div className="text-xs text-muted-foreground">{achievement.description}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold">{achievement.count}</div>
                    <div className="text-xs text-muted-foreground">Members</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};