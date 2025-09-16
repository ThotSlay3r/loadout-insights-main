import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import DeliveryAnalytics from '../DeliveryAnalytics';
import { DeliveryMetrics } from '@/lib/types';

// Mock recharts components
vi.mock('recharts', () => ({
  LineChart: ({ children }: { children: React.ReactNode }) => <div data-testid="line-chart">{children}</div>,
  BarChart: ({ children }: { children: React.ReactNode }) => <div data-testid="bar-chart">{children}</div>,
  AreaChart: ({ children }: { children: React.ReactNode }) => <div data-testid="area-chart">{children}</div>,
  Line: () => <div data-testid="line" />,
  Bar: () => <div data-testid="bar" />,
  Area: () => <div data-testid="area" />,
  XAxis: () => <div data-testid="x-axis" />,
  YAxis: () => <div data-testid="y-axis" />,
  CartesianGrid: () => <div data-testid="cartesian-grid" />,
  Tooltip: () => <div data-testid="tooltip" />,
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="responsive-container">{children}</div>
  ),
  Legend: () => <div data-testid="legend" />,
  Cell: () => <div data-testid="cell" />,
}));

const mockDeliveryMetrics: DeliveryMetrics[] = [
  {
    totalDeliveries: 150,
    onTimeDeliveries: 135,
    lateDeliveries: 15,
    onTimeRate: 90.0,
    averageDeliveryTime: 2.1,
    deliveryTrends: [
      {
        period: '2024-01-01',
        onTimeCount: 40,
        lateCount: 5,
        averageTime: 2.3,
      },
      {
        period: '2024-01-08',
        onTimeCount: 45,
        lateCount: 3,
        averageTime: 2.0,
      },
      {
        period: '2024-01-15',
        onTimeCount: 50,
        lateCount: 7,
        averageTime: 2.0,
      },
    ],
  },
];

const mockDeliveryMetricsBelowThreshold: DeliveryMetrics[] = [
  {
    totalDeliveries: 100,
    onTimeDeliveries: 85,
    lateDeliveries: 15,
    onTimeRate: 85.0, // Below 90% threshold
    averageDeliveryTime: 2.5,
    deliveryTrends: [
      {
        period: '2024-01-01',
        onTimeCount: 30,
        lateCount: 8,
        averageTime: 2.8,
      },
      {
        period: '2024-01-08',
        onTimeCount: 28,
        lateCount: 4,
        averageTime: 2.5,
      },
      {
        period: '2024-01-15',
        onTimeCount: 27,
        lateCount: 3,
        averageTime: 2.2,
      },
    ],
  },
];

describe('DeliveryAnalytics', () => {
  it('renders without crashing', () => {
    render(<DeliveryAnalytics data={mockDeliveryMetrics} />);
    expect(screen.getByText('Delivery Performance Trends')).toBeInTheDocument();
  });

  it('displays KPI cards with correct values', () => {
    render(<DeliveryAnalytics data={mockDeliveryMetrics} />);
    
    expect(screen.getByText('Total Deliveries')).toBeInTheDocument();
    expect(screen.getByText('150')).toBeInTheDocument();
    
    expect(screen.getByText('On-Time Rate')).toBeInTheDocument();
    expect(screen.getByText('90.0%')).toBeInTheDocument();
    
    expect(screen.getByText('Late Deliveries')).toBeInTheDocument();
    expect(screen.getByText('15')).toBeInTheDocument();
    
    expect(screen.getByText('Avg Delivery Time')).toBeInTheDocument();
    expect(screen.getByText('2.1 days')).toBeInTheDocument();
  });

  it('shows empty state when no data is provided', () => {
    render(<DeliveryAnalytics data={[]} />);
    
    expect(screen.getByText('No Delivery Data Available')).toBeInTheDocument();
    expect(screen.getByText('There are no delivery records to display. Complete some deliveries to see performance analytics.')).toBeInTheDocument();
  });

  it('displays performance alert when below threshold', () => {
    render(<DeliveryAnalytics data={mockDeliveryMetricsBelowThreshold} onTimeThreshold={90} />);
    
    expect(screen.getByText(/On-time delivery rate.*is below the threshold/)).toBeInTheDocument();
    expect(screen.getByText(/Consider reviewing delivery processes/)).toBeInTheDocument();
  });

  it('does not show performance alert when above threshold', () => {
    render(<DeliveryAnalytics data={mockDeliveryMetrics} onTimeThreshold={90} />);
    
    expect(screen.queryByText(/On-time delivery rate.*is below the threshold/)).not.toBeInTheDocument();
  });

  it('switches between chart types correctly', async () => {
    render(<DeliveryAnalytics data={mockDeliveryMetrics} />);
    
    // Should start with line chart
    expect(screen.getByTestId('line-chart')).toBeInTheDocument();
    
    // Click bar chart button
    const barChartButton = screen.getAllByRole('button')[1]; // Second button should be bar chart
    fireEvent.click(barChartButton);
    
    await waitFor(() => {
      expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
    });
    
    // Click area chart button
    const areaChartButton = screen.getAllByRole('button')[2]; // Third button should be area chart
    fireEvent.click(areaChartButton);
    
    await waitFor(() => {
      expect(screen.getByTestId('area-chart')).toBeInTheDocument();
    });
  });

  it('displays route insights section', () => {
    render(<DeliveryAnalytics data={mockDeliveryMetrics} showTrends={true} />);
    
    expect(screen.getByText('Route Insights')).toBeInTheDocument();
    expect(screen.getByText('Geographic and route-based delivery performance indicators')).toBeInTheDocument();
    
    expect(screen.getByText('Average Route Distance')).toBeInTheDocument();
    expect(screen.getByText('245 miles')).toBeInTheDocument();
    
    expect(screen.getByText('Route Efficiency')).toBeInTheDocument();
    expect(screen.getByText('87%')).toBeInTheDocument();
    
    expect(screen.getByText('Peak Delivery Hours')).toBeInTheDocument();
    expect(screen.getByText('2-4 PM')).toBeInTheDocument();
  });

  it('hides route insights when showTrends is false', () => {
    render(<DeliveryAnalytics data={mockDeliveryMetrics} showTrends={false} />);
    
    expect(screen.queryByText('Route Insights')).not.toBeInTheDocument();
  });

  it('displays time range in description when provided', () => {
    const timeRange = {
      start: new Date('2024-01-01'),
      end: new Date('2024-01-31'),
    };
    
    render(<DeliveryAnalytics data={mockDeliveryMetrics} timeRange={timeRange} />);
    
    expect(screen.getByText('1/1/2024 - 1/31/2024')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(
      <DeliveryAnalytics data={mockDeliveryMetrics} className="custom-class" />
    );
    
    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('uses custom onTimeThreshold', () => {
    render(<DeliveryAnalytics data={mockDeliveryMetrics} onTimeThreshold={95} />);
    
    // With 90% on-time rate and 95% threshold, should show alert
    expect(screen.getByText(/On-time delivery rate.*is below the threshold/)).toBeInTheDocument();
  });

  it('handles data with no trends gracefully', () => {
    const dataWithoutTrends: DeliveryMetrics[] = [
      {
        totalDeliveries: 50,
        onTimeDeliveries: 45,
        lateDeliveries: 5,
        onTimeRate: 90.0,
        averageDeliveryTime: 2.0,
        deliveryTrends: [],
      },
    ];
    
    render(<DeliveryAnalytics data={dataWithoutTrends} />);
    
    expect(screen.getByText('No Delivery Data Available')).toBeInTheDocument();
  });

  it('calculates trends correctly when multiple data points exist', () => {
    render(<DeliveryAnalytics data={mockDeliveryMetrics} showTrends={true} />);
    
    // Should show trend indicators in KPI cards
    const trendElements = screen.getAllByText(/\d+\.\d+[%d]/);
    expect(trendElements.length).toBeGreaterThan(0);
  });

  it('renders chart components with correct props', () => {
    render(<DeliveryAnalytics data={mockDeliveryMetrics} />);
    
    expect(screen.getByTestId('responsive-container')).toBeInTheDocument();
    expect(screen.getByTestId('line-chart')).toBeInTheDocument();
    expect(screen.getByTestId('cartesian-grid')).toBeInTheDocument();
    expect(screen.getByTestId('x-axis')).toBeInTheDocument();
    expect(screen.getAllByTestId('y-axis')).toHaveLength(2); // Two Y axes for dual scale
    expect(screen.getByTestId('tooltip')).toBeInTheDocument();
    expect(screen.getByTestId('legend')).toBeInTheDocument();
  });
});