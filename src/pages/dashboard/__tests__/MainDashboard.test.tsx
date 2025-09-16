import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi, describe, it, beforeEach, afterEach, expect } from 'vitest';
import { MainDashboard } from '../MainDashboard';
import { useDashboardMetrics } from '@/hooks/useDashboardData';

// Mock hooks
vi.mock('@/hooks/useDashboardData');

const mockUseDashboardMetrics = vi.mocked(useDashboardMetrics);

const mockDashboardData = {
  success: true,
  data: {
    totalLoadouts: 156,
    totalRevenue: 245000,
    averageDeliveryTime: "2.3",
    onTimeDeliveryRate: 94.2
  }
};

const renderWithProviders = (component: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        {component}
      </BrowserRouter>
    </QueryClientProvider>
  );
};

describe('MainDashboard', () => {
  beforeEach(() => {
    mockUseDashboardMetrics.mockReturnValue({
      data: mockDashboardData,
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    } as any);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders dashboard header and title', () => {
    renderWithProviders(<MainDashboard />);
    
    expect(screen.getByText('Loadout Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Comprehensive analytics and insights for your loadout operations')).toBeInTheDocument();
  });

  it('renders tab navigation', () => {
    renderWithProviders(<MainDashboard />);
    
    expect(screen.getByRole('tab', { name: 'Overview' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Analytics' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Reports' })).toBeInTheDocument();
  });

  it('renders KPI cards with dashboard metrics', () => {
    renderWithProviders(<MainDashboard />);
    
    expect(screen.getByText('Total Loadouts')).toBeInTheDocument();
    expect(screen.getByText('156')).toBeInTheDocument();
    expect(screen.getByText('Total Revenue')).toBeInTheDocument();
    expect(screen.getByText('$245K')).toBeInTheDocument();
    expect(screen.getByText('Avg Delivery Time')).toBeInTheDocument();
    expect(screen.getByText('2.3')).toBeInTheDocument();
    expect(screen.getByText('On-Time Delivery')).toBeInTheDocument();
    expect(screen.getByText('94.2')).toBeInTheDocument();
  });

  it('renders quick action buttons', () => {
    renderWithProviders(<MainDashboard />);
    
    expect(screen.getByText('Delivery Analytics')).toBeInTheDocument();
    expect(screen.getByText('Financial Reports')).toBeInTheDocument();
    expect(screen.getByText('Inventory Status')).toBeInTheDocument();
    expect(screen.getByText('Performance')).toBeInTheDocument();
  });

  it('has tab navigation functionality', () => {
    renderWithProviders(<MainDashboard />);
    
    // Check that tabs are clickable
    const analyticsTab = screen.getByRole('tab', { name: 'Analytics' });
    const reportsTab = screen.getByRole('tab', { name: 'Reports' });
    const overviewTab = screen.getByRole('tab', { name: 'Overview' });
    
    expect(analyticsTab).toBeInTheDocument();
    expect(reportsTab).toBeInTheDocument();
    expect(overviewTab).toBeInTheDocument();
    
    // Verify tabs are clickable (no errors thrown)
    fireEvent.click(analyticsTab);
    fireEvent.click(reportsTab);
    fireEvent.click(overviewTab);
  });

  it('calls refetch when refresh button is clicked', () => {
    const mockRefetch = vi.fn();
    mockUseDashboardMetrics.mockReturnValue({
      data: mockDashboardData,
      isLoading: false,
      error: null,
      refetch: mockRefetch,
    } as any);

    renderWithProviders(<MainDashboard />);
    
    const refreshButton = screen.getByRole('button', { name: /refresh/i });
    fireEvent.click(refreshButton);
    
    expect(mockRefetch).toHaveBeenCalledTimes(1);
  });

  it('shows loading state', () => {
    mockUseDashboardMetrics.mockReturnValue({
      data: null,
      isLoading: true,
      error: null,
      refetch: vi.fn(),
    } as any);

    renderWithProviders(<MainDashboard />);
    
    const refreshButton = screen.getByRole('button', { name: /refresh/i });
    expect(refreshButton).toBeDisabled();
  });

  it('has responsive layout structure', () => {
    const { container } = renderWithProviders(<MainDashboard />);
    
    // Check that the main container has proper classes
    const mainContainer = container.querySelector('.min-h-screen.bg-background');
    expect(mainContainer).toBeInTheDocument();
    
    // Check that grid elements exist
    expect(screen.getByText('Key Performance Indicators')).toBeInTheDocument();
    expect(screen.getByText('Quick Actions')).toBeInTheDocument();
  });
});