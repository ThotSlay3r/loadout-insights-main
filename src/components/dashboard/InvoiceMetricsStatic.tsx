import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  AlertCircle,
  CheckCircle,
  Calendar,
  RefreshCw
} from 'lucide-react';
import { 
  formatCurrency, 
  formatPercentage
} from '@/lib/utils/financial-calculations';

interface InvoiceMetricsProps {
  className?: string;
  showTimeFilter?: boolean;
}

const TIME_RANGES = {
  '7d': { label: '7 Days', days: 7 },
  '30d': { label: '30 Days', days: 30 },
  '90d': { label: '90 Days', days: 90 },
  '1y': { label: '1 Year', days: 365 },
};

const CHART_COLORS = {
  primary: '#18c3b2',
  secondary: '#8b5cf6',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  muted: '#6b7280',
};

// Static mock data for demonstration
const mockMetrics = {
  totalInvoices: 100,
  totalAmount: 250000,
  paidAmount: 187500,
  pendingAmount: 50000,
  overdueAmount: 12500,
  averagePaymentTime: 14.5,
  paymentTrends: [
    { period: '2025-01-01', amount: 50000, count: 10 },
    { period: '2025-01-08', amount: 60000, count: 12 },
    { period: '2025-01-15', amount: 77500, count: 15 },
  ],
};

const revenueData = [
  { period: '2025-01-01', revenue: 45000, count: 8, averageValue: 5625 },
  { period: '2025-01-08', revenue: 52000, count: 10, averageValue: 5200 },
  { period: '2025-01-15', revenue: 68000, count: 12, averageValue: 5667 },
  { period: '2025-01-22', revenue: 85000, count: 15, averageValue: 5667 },
];

const statusDistribution = [
  { name: 'Paid', value: 75, color: CHART_COLORS.success },
  { name: 'Sent', value: 20, color: CHART_COLORS.primary },
  { name: 'Overdue', value: 5, color: CHART_COLORS.danger },
];

export function InvoiceMetricsStatic({ 
  className = '', 
  showTimeFilter = true
}: InvoiceMetricsProps) {
  const [selectedTimeRange, setSelectedTimeRange] = useState<string>('30d');
  
  const collectionRate = 75.0;
  const overdueRate = 5.0;

  const handleRefresh = () => {
    console.log('Refresh clicked');
  };

  const handleTimeRangeChange = (value: string) => {
    setSelectedTimeRange(value);
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header with filters */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Invoice Metrics</h2>
          <p className="text-muted-foreground">
            Financial analytics and payment tracking (Static Demo)
          </p>
        </div>
        <div className="flex items-center gap-2">
          {showTimeFilter && (
            <Select value={selectedTimeRange} onValueChange={handleTimeRangeChange}>
              <SelectTrigger className="w-32">
                <Calendar className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(TIME_RANGES).map(([key, range]) => (
                  <SelectItem key={key} value={key}>
                    {range.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleRefresh}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Total Revenue */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(mockMetrics.totalAmount)}
            </div>
            <p className="text-xs text-muted-foreground">
              {mockMetrics.totalInvoices} invoices
            </p>
          </CardContent>
        </Card>

        {/* Paid Amount */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Paid Amount</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(mockMetrics.paidAmount)}
            </div>
            <p className="text-xs text-muted-foreground">
              {formatPercentage(collectionRate)} collection rate
            </p>
          </CardContent>
        </Card>

        {/* Pending Amount */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Amount</CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {formatCurrency(mockMetrics.pendingAmount)}
            </div>
            <p className="text-xs text-muted-foreground">
              Awaiting payment
            </p>
          </CardContent>
        </Card>

        {/* Overdue Amount */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Amount</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(mockMetrics.overdueAmount)}
            </div>
            <p className="text-xs text-muted-foreground">
              {formatPercentage(overdueRate)} overdue rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Revenue Trends Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Revenue Trends</CardTitle>
            <CardDescription>
              Weekly revenue over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="period" 
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => new Date(value).toLocaleDateString()}
                />
                <YAxis 
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => formatCurrency(value)}
                />
                <Tooltip 
                  formatter={(value: number) => [formatCurrency(value), 'Revenue']}
                  labelFormatter={(label) => new Date(label).toLocaleDateString()}
                />
                <Line 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke={CHART_COLORS.primary}
                  strokeWidth={2}
                  dot={{ fill: CHART_COLORS.primary, strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Invoice Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Invoice Status Distribution</CardTitle>
            <CardDescription>
              Breakdown by invoice status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Payment Trends Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Trends</CardTitle>
          <CardDescription>
            Payment amounts and frequency over time
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={mockMetrics.paymentTrends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="period" 
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => new Date(value).toLocaleDateString()}
              />
              <YAxis 
                yAxisId="amount"
                orientation="left"
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => formatCurrency(value)}
              />
              <YAxis 
                yAxisId="count"
                orientation="right"
                tick={{ fontSize: 12 }}
              />
              <Tooltip 
                formatter={(value: number, name: string) => [
                  name === 'amount' ? formatCurrency(value) : value,
                  name === 'amount' ? 'Payment Amount' : 'Payment Count'
                ]}
                labelFormatter={(label) => new Date(label).toLocaleDateString()}
              />
              <Bar 
                yAxisId="amount"
                dataKey="amount" 
                fill={CHART_COLORS.primary}
                name="amount"
              />
              <Bar 
                yAxisId="count"
                dataKey="count" 
                fill={CHART_COLORS.secondary}
                name="count"
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Performance</CardTitle>
          <CardDescription>
            Key payment and collection metrics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Avg Payment Time</p>
                <p className="text-2xl font-bold">
                  {mockMetrics.averagePaymentTime.toFixed(1)} days
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium">Collection Rate</p>
                <p className="text-2xl font-bold text-green-600">
                  {formatPercentage(collectionRate)}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <TrendingDown className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-sm font-medium">Overdue Rate</p>
                <p className="text-2xl font-bold text-red-600">
                  {formatPercentage(overdueRate)}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}