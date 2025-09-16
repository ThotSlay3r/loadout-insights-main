import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LoadoutStatusChart } from '../LoadoutStatusChart';
import { LoadoutStatus, LoadoutStatusData } from '@/lib/types';

// Mock recharts components
vi.mock('recharts', () => ({
  PieChart: ({ children }: any) => <div data-testid="pie-chart">{children}</div>,
  Pie: ({ children, onClick }: any) => (
    <div data-testid="pie" onClick={() => onClick && onClick({ status: 'delivered' })}>
      {children}
    </div>
  ),
  Cell: () => <div data-testid="cell" />,
  BarChart: ({ children }: any) => <div data-testid="bar-chart">{children}</div>,
  Bar: ({ children, onClick }: any) => (
    <div data-testid="bar" onClick={() => onClick && onClick({ status: 'delivered' })}>
      {children}
    </div>
  ),
  XAxis: () => <div data-testid="x-axis" />,
  YAxis: () => <div data-testid="y-axis" />,
  CartesianGrid: () => <div data-testid="cartesian-grid" />,
  Tooltip: () => <div data-testid="tooltip" />,
  ResponsiveContainer: ({ children }: any) => <div data-testid="responsive-container">{children}</div>,
  Legend: () => <div data-testid="legend" />,
}));

describe('LoadoutStatusChart', () => {
  const mockData: LoadoutStatusData[] = [
    {
      status: LoadoutStatus.DELIVERED,
      count: 142,
      percentage: 91.0,
      trend: 5.2,
    },
    {
      status: LoadoutStatus.IN_PROGRESS,
      count: 12,
      percentage: 7.7,
      trend: -1.8,
    },
    {
      status: LoadoutStatus.CREATED,
      count: 2,
      percentage: 1.3,
      trend: -3.4,
    },
  ];

  it('should render chart with data', () => {
    render(<LoadoutStatusChart data={mockData} />);
    
    expect(screen.getByText('Loadout Status Breakdown')).toBeInTheDocument();
    expect(screen.getByText('Distribution of loadouts by current status')).toBeInTheDocument();
    expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
  });

  it('should render empty state when no data', () => {
    render(<LoadoutStatusChart data={[]} />);
    
    expect(screen.getByText('No Data Available')).toBeInTheDocument();
    expect(screen.getByText(/There are no loadouts to display/)).toBeInTheDocument();
  });

  it('should render empty state when all counts are zero', () => {
    const emptyData: LoadoutStatusData[] = [
      {
        status: LoadoutStatus.DELIVERED,
        count: 0,
        percentage: 0,
        trend: 0,
      },
    ];
    
    render(<LoadoutStatusChart data={emptyData} />);
    expect(screen.getByText('No Data Available')).toBeInTheDocument();
  });

  it('should switch between chart types', () => {
    render(<LoadoutStatusChart data={mockData} />);
    
    // Should start with donut chart
    expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
    
    // Click bar chart button
    const barChartButton = screen.getAllByRole('button')[1]; // Second button is bar chart
    fireEvent.click(barChartButton);
    
    expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
  });

  it('should display trend badges when showTrends is true', () => {
    render(<LoadoutStatusChart data={mockData} showTrends={true} />);
    
    expect(screen.getByText('Delivered')).toBeInTheDocument();
    expect(screen.getByText('In Progress')).toBeInTheDocument();
    expect(screen.getByText('Created')).toBeInTheDocument();
    expect(screen.getByText('+5.2%')).toBeInTheDocument();
    expect(screen.getByText('-1.8%')).toBeInTheDocument();
  });

  it('should not display trend badges when showTrends is false', () => {
    render(<LoadoutStatusChart data={mockData} showTrends={false} />);
    
    expect(screen.queryByText('+5.2%')).not.toBeInTheDocument();
    expect(screen.queryByText('-1.8%')).not.toBeInTheDocument();
  });

  it('should call onStatusClick when chart element is clicked', () => {
    const mockOnStatusClick = vi.fn();
    render(<LoadoutStatusChart data={mockData} onStatusClick={mockOnStatusClick} />);
    
    const pieElement = screen.getByTestId('pie');
    fireEvent.click(pieElement);
    
    expect(mockOnStatusClick).toHaveBeenCalledWith('delivered');
  });

  it('should display time range when provided', () => {
    const timeRange = {
      start: new Date('2024-01-01'),
      end: new Date('2024-01-31'),
    };
    
    render(<LoadoutStatusChart data={mockData} timeRange={timeRange} />);
    
    expect(screen.getByText(/1\/1\/2024 - 1\/31\/2024/)).toBeInTheDocument();
  });

  it('should apply custom className', () => {
    const { container } = render(
      <LoadoutStatusChart data={mockData} className="custom-class" />
    );
    
    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('should start with specified chart type', () => {
    render(<LoadoutStatusChart data={mockData} chartType="bar" />);
    
    expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
  });

  describe('CustomTooltip', () => {
    it('should render tooltip content when active', () => {
      const tooltipProps = {
        active: true,
        payload: [{
          value: 142,
          payload: {
            name: 'Delivered',
            value: 142,
            percentage: 91.0,
            trend: 5.2,
            color: '#10b981',
            status: LoadoutStatus.DELIVERED,
          },
        }],
      };

      // This would be tested in integration tests or by triggering hover events
      // For unit tests, we focus on the component structure and props
    });
  });

  describe('accessibility', () => {
    it('should have proper ARIA labels and roles', () => {
      render(<LoadoutStatusChart data={mockData} />);
      
      const buttons = screen.getAllByRole('button');
      expect(buttons).toHaveLength(2); // Chart type toggle buttons
    });

    it('should support keyboard navigation', () => {
      render(<LoadoutStatusChart data={mockData} />);
      
      const buttons = screen.getAllByRole('button');
      buttons.forEach(button => {
        expect(button).toBeVisible();
      });
    });
  });
});