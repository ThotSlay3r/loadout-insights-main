import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BarChart3, PieChart as PieChartIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { LoadoutStatusData, TimeRange } from '@/lib/types';
import {
  transformStatusDataForChart,
  formatPercentage,
  formatTrend,
  ChartStatusData,
} from '@/lib/utils/chart-utils';

export type ChartType = 'donut' | 'bar';

export interface LoadoutStatusChartProps {
  data: LoadoutStatusData[];
  chartType?: ChartType;
  showTrends?: boolean;
  timeRange?: TimeRange;
  onStatusClick?: (status: string) => void;
  className?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    value: number;
    payload: ChartStatusData;
  }>;
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const trend = formatTrend(data.trend);
    
    return (
      <div className="bg-background border border-border rounded-lg p-3 shadow-lg">
        <p className="font-medium">{data.name}</p>
        <p className="text-sm text-muted-foreground">
          Count: <span className="font-medium text-foreground">{data.value}</span>
        </p>
        <p className="text-sm text-muted-foreground">
          Percentage: <span className="font-medium text-foreground">{formatPercentage(data.percentage)}</span>
        </p>
        <p className="text-sm text-muted-foreground">
          Trend: <span className={`font-medium ${trend.color}`}>{trend.text}</span>
        </p>
      </div>
    );
  }
  return null;
};

const EmptyState: React.FC = () => (
  <div className="flex flex-col items-center justify-center h-64 text-center">
    <PieChartIcon className="h-12 w-12 text-muted-foreground mb-4" />
    <h3 className="text-lg font-medium text-foreground mb-2">No Data Available</h3>
    <p className="text-sm text-muted-foreground max-w-sm">
      There are no loadouts to display. Create some loadouts to see the status breakdown.
    </p>
  </div>
);

export const LoadoutStatusChart: React.FC<LoadoutStatusChartProps> = ({
  data,
  chartType = 'donut',
  showTrends = true,
  timeRange,
  onStatusClick,
  className = '',
}) => {
  const [currentChartType, setCurrentChartType] = React.useState<ChartType>(chartType);
  
  const chartData = React.useMemo(() => transformStatusDataForChart(data), [data]);
  
  const hasData = data && data.length > 0 && data.some(item => item.count > 0);
  
  const handleCellClick = React.useCallback((entry: ChartStatusData) => {
    if (onStatusClick) {
      onStatusClick(entry.status);
    }
  }, [onStatusClick]);

  const renderDonutChart = () => (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={120}
          paddingAngle={2}
          dataKey="value"
          onClick={handleCellClick}
          className="cursor-pointer"
        >
          {chartData.map((entry, index) => (
            <Cell 
              key={`cell-${index}`} 
              fill={entry.color}
              className="hover:opacity-80 transition-opacity"
            />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend 
          verticalAlign="bottom" 
          height={36}
          formatter={(value, entry) => (
            <span style={{ color: entry.color }}>{value}</span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  );

  const renderBarChart = () => (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis 
          dataKey="name" 
          className="text-xs fill-muted-foreground"
          tick={{ fontSize: 12 }}
        />
        <YAxis 
          className="text-xs fill-muted-foreground"
          tick={{ fontSize: 12 }}
        />
        <Tooltip content={<CustomTooltip />} />
        <Bar 
          dataKey="value" 
          radius={[4, 4, 0, 0]}
          onClick={handleCellClick}
          className="cursor-pointer"
        >
          {chartData.map((entry, index) => (
            <Cell 
              key={`cell-${index}`} 
              fill={entry.color}
              className="hover:opacity-80 transition-opacity"
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );

  const renderTrendBadges = () => {
    if (!showTrends) return null;
    
    return (
      <div className="flex flex-wrap gap-2 mt-4">
        {chartData.map((item) => {
          const trend = formatTrend(item.trend);
          const TrendIcon = item.trend > 0 ? TrendingUp : item.trend < 0 ? TrendingDown : null;
          
          return (
            <Badge key={item.status} variant="secondary" className="flex items-center gap-1">
              <div 
                className="w-2 h-2 rounded-full" 
                style={{ backgroundColor: item.color }}
              />
              <span className="text-xs">{item.name}</span>
              {TrendIcon && <TrendIcon className="h-3 w-3" />}
              <span className={`text-xs ${trend.color}`}>{trend.text}</span>
            </Badge>
          );
        })}
      </div>
    );
  };

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div>
          <CardTitle className="text-lg font-medium">Loadout Status Breakdown</CardTitle>
          <CardDescription>
            Distribution of loadouts by current status
            {timeRange && (
              <span className="block text-xs mt-1">
                {timeRange.start.toLocaleDateString()} - {timeRange.end.toLocaleDateString()}
              </span>
            )}
          </CardDescription>
        </div>
        <div className="flex gap-2">
          <Button
            variant={currentChartType === 'donut' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setCurrentChartType('donut')}
            className="h-8 w-8 p-0"
          >
            <PieChartIcon className="h-4 w-4" />
          </Button>
          <Button
            variant={currentChartType === 'bar' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setCurrentChartType('bar')}
            className="h-8 w-8 p-0"
          >
            <BarChart3 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {!hasData ? (
          <EmptyState />
        ) : (
          <>
            {currentChartType === 'donut' ? renderDonutChart() : renderBarChart()}
            {renderTrendBadges()}
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default LoadoutStatusChart;