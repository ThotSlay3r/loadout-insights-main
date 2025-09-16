import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { expect, vi, describe, it } from 'vitest';
import LoadoutDashboardDemo from '../LoadoutDashboardDemo';

// Mock the useDashboardMetrics hook to avoid API calls
vi.mock('@/hooks/useDashboardData', () => ({
  useDashboardMetrics: () => ({
    data: {
      success: true,
      data: {
        totalLoadouts: 156,
        totalRevenue: 245000,
        averageDeliveryTime: "2.3",
        onTimeDeliveryRate: 94.2
      }
    },
    isLoading: false,
    error: null,
    refetch: vi.fn(),
  })
}));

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

describe('LoadoutDashboardDemo', () => {
  it('renders demo page header', () => {
    renderWithProviders(<LoadoutDashboardDemo />);

    expect(screen.getByText('Loadout Dashboard Demo')).toBeInTheDocument();
    expect(screen.getByText(/This demo showcases the responsive dashboard layout/)).toBeInTheDocument();
  });

  it('renders the dashboard content', () => {
    renderWithProviders(<LoadoutDashboardDemo />);

    // Check that the main dashboard content is rendered
    expect(screen.getByText('Loadout Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Comprehensive analytics and insights for your loadout operations')).toBeInTheDocument();
  });

  it('has proper demo page structure', () => {
    const { container } = renderWithProviders(<LoadoutDashboardDemo />);

    // Check that the main container has proper classes
    const mainContainer = container.querySelector('.min-h-screen.bg-background');
    expect(mainContainer).toBeInTheDocument();
  });

  it('includes demo description', () => {
    renderWithProviders(<LoadoutDashboardDemo />);

    expect(screen.getByText(/tabbed navigation/)).toBeInTheDocument();
    expect(screen.getByText(/mobile-optimized design/)).toBeInTheDocument();
    expect(screen.getByText(/smooth transitions/)).toBeInTheDocument();
  });
});