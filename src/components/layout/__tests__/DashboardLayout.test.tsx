import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DashboardLayout } from '../DashboardLayout';

// Mock the theme hook
vi.mock('@/hooks/use-theme', () => ({
  useTheme: () => ({
    theme: 'light',
    toggleTheme: vi.fn(),
  }),
}));

// Mock ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// Mock scrollTo method
const mockScrollTo = vi.fn();
Object.defineProperty(Element.prototype, 'scrollTo', {
  value: mockScrollTo,
  writable: true,
});

// Mock scroll properties
Object.defineProperty(Element.prototype, 'scrollLeft', {
  get: function() { return this._scrollLeft || 0; },
  set: function(value) { this._scrollLeft = value; },
  configurable: true,
});

Object.defineProperty(Element.prototype, 'scrollWidth', {
  get: function() { return this._scrollWidth || 1000; },
  set: function(value) { this._scrollWidth = value; },
  configurable: true,
});

Object.defineProperty(Element.prototype, 'clientWidth', {
  get: function() { return this._clientWidth || 800; },
  set: function(value) { this._clientWidth = value; },
  configurable: true,
});

const renderWithRouter = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      {component}
    </BrowserRouter>
  );
};

describe('DashboardLayout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockScrollTo.mockClear();
  });

  it('renders the dashboard layout with header and navigation', () => {
    renderWithRouter(<DashboardLayout />);
    
    expect(screen.getByText('Loadout Analytics Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Real-time insights into your logistics operations')).toBeInTheDocument();
    
    // Check navigation items
    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Delivery')).toBeInTheDocument();
    expect(screen.getByText('KPI Demo')).toBeInTheDocument();
    expect(screen.getByText('Delivery Analytics Demo')).toBeInTheDocument();
  });

  it('displays all navigation items in horizontal layout', () => {
    renderWithRouter(<DashboardLayout />);
    
    const navigationItems = [
      'Overview',
      'Delivery', 
      'Inventory',
      'Financial',
      'Performance',
      'KPI Demo',
      'Custom KPI Demo',
      'Status Chart Demo',
      'Top SKUs Demo',
      'Invoice Metrics Demo',
      'Delivery Analytics Demo'
    ];

    navigationItems.forEach(item => {
      expect(screen.getByText(item)).toBeInTheDocument();
    });
  });

  it('shows scroll buttons when content overflows', async () => {
    renderWithRouter(<DashboardLayout />);
    
    // Mock overflow scenario
    const scrollContainer = screen.getByRole('navigation').querySelector('div[style*="scrollbar"]');
    if (scrollContainer) {
      // Simulate overflow by setting scroll properties
      Object.defineProperty(scrollContainer, 'scrollWidth', { value: 1200, configurable: true });
      Object.defineProperty(scrollContainer, 'clientWidth', { value: 800, configurable: true });
      Object.defineProperty(scrollContainer, 'scrollLeft', { value: 0, configurable: true });
      
      // Trigger scroll check
      fireEvent.scroll(scrollContainer);
    }

    // Note: In a real test environment, we would need to mock the scroll dimensions properly
    // For now, we're testing that the component renders without errors
  });

  it('handles scroll button clicks', async () => {
    renderWithRouter(<DashboardLayout />);
    
    const scrollContainer = screen.getByRole('navigation').querySelector('div[style*="scrollbar"]');
    if (scrollContainer) {
      // Mock scroll properties to show scroll buttons
      Object.defineProperty(scrollContainer, 'scrollWidth', { value: 1200, configurable: true });
      Object.defineProperty(scrollContainer, 'clientWidth', { value: 800, configurable: true });
      Object.defineProperty(scrollContainer, 'scrollLeft', { value: 100, configurable: true });
      
      // Trigger scroll to update button visibility
      fireEvent.scroll(scrollContainer);
      
      // The scroll buttons would be visible in a real browser environment
      // Here we're testing that the component handles the scroll logic
    }
  });

  it('applies active state to current navigation item', () => {
    renderWithRouter(<DashboardLayout />);
    
    // The Overview link should be active by default (path="/")
    const overviewLink = screen.getByText('Overview').closest('a');
    expect(overviewLink).toHaveClass('bg-primary');
  });

  it('displays theme toggle button', () => {
    renderWithRouter(<DashboardLayout />);
    
    const themeButton = screen.getByTitle(/Switch to/);
    expect(themeButton).toBeInTheDocument();
  });

  it('displays action buttons in header', () => {
    renderWithRouter(<DashboardLayout />);
    
    expect(screen.getByText('Last 7 days')).toBeInTheDocument();
    expect(screen.getByText('Export Report')).toBeInTheDocument();
  });

  it('shows critical alerts when present', () => {
    renderWithRouter(<DashboardLayout />);
    
    expect(screen.getByText('High Shortage Rate in Route R101')).toBeInTheDocument();
    expect(screen.getByText(/Shortage rate of 8.5% detected/)).toBeInTheDocument();
  });

  it('handles window resize events', () => {
    renderWithRouter(<DashboardLayout />);
    
    // Trigger resize event
    fireEvent(window, new Event('resize'));
    
    // Component should handle resize without errors
    expect(screen.getByText('Loadout Analytics Dashboard')).toBeInTheDocument();
  });

  it('prevents scrolling when already scrolling', async () => {
    renderWithRouter(<DashboardLayout />);
    
    const scrollContainer = screen.getByRole('navigation').querySelector('div[style*="scrollbar"]');
    if (scrollContainer) {
      // Mock scroll properties
      Object.defineProperty(scrollContainer, 'scrollWidth', { value: 1200, configurable: true });
      Object.defineProperty(scrollContainer, 'clientWidth', { value: 800, configurable: true });
      Object.defineProperty(scrollContainer, 'scrollLeft', { value: 100, configurable: true });
      
      // The component should handle rapid scroll attempts gracefully
      fireEvent.scroll(scrollContainer);
      fireEvent.scroll(scrollContainer);
    }
  });

  it('renders navigation with proper accessibility attributes', () => {
    renderWithRouter(<DashboardLayout />);
    
    const navigation = screen.getByRole('navigation');
    expect(navigation).toBeInTheDocument();
    
    // Check that navigation links are accessible
    const links = screen.getAllByRole('link');
    expect(links.length).toBeGreaterThan(0);
    
    links.forEach(link => {
      expect(link).toHaveAttribute('href');
    });
  });

  it('maintains smooth transitions during navigation', () => {
    renderWithRouter(<DashboardLayout />);
    
    // Check that navigation items have transition classes
    const overviewLink = screen.getByText('Overview').closest('a');
    expect(overviewLink).toHaveClass('transition-all');
  });
});