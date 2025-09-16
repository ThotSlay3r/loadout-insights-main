import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { TrendingUp } from 'lucide-react';
import { KPICard } from '../KPICard';

describe('KPICard', () => {
  const defaultProps = {
    title: 'Total Revenue',
    value: 125000,
    unit: '$',
    icon: TrendingUp,
  };

  describe('Basic Rendering', () => {
    it('displays correct title and value', () => {
      render(<KPICard {...defaultProps} />);
      
      expect(screen.getByText('Total Revenue')).toBeInTheDocument();
      expect(screen.getByText('125,000')).toBeInTheDocument();
      expect(screen.getByText('$')).toBeInTheDocument();
    });

    it('renders icon correctly', () => {
      render(<KPICard {...defaultProps} />);
      
      // Look for the SVG element directly
      const icon = document.querySelector('svg');
      expect(icon).toBeInTheDocument();
    });

    it('formats numeric values with locale formatting', () => {
      render(<KPICard {...defaultProps} value={1234567} />);
      
      expect(screen.getByText('1,234,567')).toBeInTheDocument();
    });

    it('displays string values as-is', () => {
      render(<KPICard {...defaultProps} value="N/A" />);
      
      expect(screen.getByText('N/A')).toBeInTheDocument();
    });
  });

  describe('Trend Display', () => {
    it('shows positive trend with up arrow', () => {
      render(<KPICard {...defaultProps} change={15.5} trend="up" />);
      
      expect(screen.getByText('15.5%')).toBeInTheDocument();
      // Check for up arrow by looking for the ArrowUpRight icon
      const trendElement = screen.getByText('15.5%').closest('div');
      expect(trendElement).toHaveClass('text-green-700');
    });

    it('shows negative trend with down arrow', () => {
      render(<KPICard {...defaultProps} change={-8.2} trend="down" />);
      
      expect(screen.getByText('8.2%')).toBeInTheDocument();
      const trendElement = screen.getByText('8.2%').closest('div');
      expect(trendElement).toHaveClass('text-red-700');
    });

    it('does not show trend when neutral', () => {
      render(<KPICard {...defaultProps} change={5} trend="neutral" />);
      
      expect(screen.queryByText('5%')).not.toBeInTheDocument();
    });

    it('does not show trend when change is undefined', () => {
      render(<KPICard {...defaultProps} />);
      
      expect(screen.queryByText('%')).not.toBeInTheDocument();
    });
  });

  describe('Color Schemes', () => {
    it('applies primary color by default', () => {
      render(<KPICard {...defaultProps} />);
      
      const iconContainer = document.querySelector('svg')?.parentElement;
      expect(iconContainer).toHaveClass('bg-primary/15');
    });

    it('applies success color scheme', () => {
      render(<KPICard {...defaultProps} color="success" />);
      
      const iconContainer = document.querySelector('svg')?.parentElement;
      expect(iconContainer).toHaveClass('bg-emerald-500/15');
    });

    it('applies warning color scheme', () => {
      render(<KPICard {...defaultProps} color="warning" />);
      
      const iconContainer = document.querySelector('svg')?.parentElement;
      expect(iconContainer).toHaveClass('bg-amber-500/15');
    });

    it('applies info color scheme', () => {
      render(<KPICard {...defaultProps} color="info" />);
      
      const iconContainer = document.querySelector('svg')?.parentElement;
      expect(iconContainer).toHaveClass('bg-sky-500/15');
    });

    it('applies custom color scheme', () => {
      render(<KPICard {...defaultProps} color="custom" customColor="#ff6b35" />);
      
      const iconContainer = document.querySelector('svg')?.parentElement;
      expect(iconContainer).toHaveStyle({ backgroundColor: '#ff6b3526' });
    });

    it('applies background gradients for color schemes', () => {
      const { rerender } = render(<KPICard {...defaultProps} color="success" />);
      
      let card = document.querySelector('.bg-gradient-to-br');
      expect(card).toBeInTheDocument();
      
      rerender(<KPICard {...defaultProps} color="warning" />);
      card = document.querySelector('.bg-gradient-to-br');
      expect(card).toBeInTheDocument();
      
      rerender(<KPICard {...defaultProps} color="info" />);
      card = document.querySelector('.bg-gradient-to-br');
      expect(card).toBeInTheDocument();
    });

    it('applies custom background for custom colors', () => {
      render(<KPICard {...defaultProps} color="custom" customColor="#ff6b35" />);
      
      const card = document.querySelector('[style*="background"]');
      expect(card).toBeInTheDocument();
    });
  });

  describe('Loading States', () => {
    it('shows skeleton loader when loading', () => {
      render(<KPICard {...defaultProps} loading={true} />);
      
      // Check for skeleton elements by class
      const skeletons = document.querySelectorAll('.animate-pulse');
      expect(skeletons.length).toBeGreaterThan(0);
      
      // Should not show actual content
      expect(screen.queryByText('Total Revenue')).not.toBeInTheDocument();
      expect(screen.queryByText('125,000')).not.toBeInTheDocument();
    });

    it('shows shimmer animation during loading', () => {
      render(<KPICard {...defaultProps} loading={true} />);
      
      const shimmerElement = document.querySelector('.animate-shimmer');
      expect(shimmerElement).toBeInTheDocument();
    });
  });

  describe('Error States', () => {
    it('displays error message when error occurs', () => {
      const errorMessage = 'Failed to load data';
      render(<KPICard {...defaultProps} error={errorMessage} />);
      
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
      expect(screen.getByText('Total Revenue')).toBeInTheDocument();
      
      // Should not show actual value
      expect(screen.queryByText('125,000')).not.toBeInTheDocument();
    });

    it('shows retry button when onRetry is provided', () => {
      const onRetry = vi.fn();
      render(<KPICard {...defaultProps} error="Network error" onRetry={onRetry} />);
      
      const retryButton = screen.getByRole('button', { name: /retry/i });
      expect(retryButton).toBeInTheDocument();
      
      fireEvent.click(retryButton);
      expect(onRetry).toHaveBeenCalledTimes(1);
    });

    it('does not show retry button when onRetry is not provided', () => {
      render(<KPICard {...defaultProps} error="Network error" />);
      
      expect(screen.queryByRole('button', { name: /retry/i })).not.toBeInTheDocument();
    });

    it('applies error styling to card', () => {
      render(<KPICard {...defaultProps} error="Error message" />);
      
      const card = screen.getByRole('alert').closest('.border-destructive\\/50');
      expect(card).toBeInTheDocument();
    });
  });

  describe('Custom KPI Features', () => {
    it('shows edit and delete buttons for custom KPIs on hover', () => {
      const onEdit = vi.fn();
      const onDelete = vi.fn();
      
      render(
        <KPICard 
          {...defaultProps} 
          isCustom={true} 
          onEdit={onEdit} 
          onDelete={onDelete} 
        />
      );
      
      const editButton = screen.getByLabelText(/edit.*total revenue.*kpi/i);
      const deleteButton = screen.getByLabelText(/delete.*total revenue.*kpi/i);
      
      expect(editButton).toBeInTheDocument();
      expect(deleteButton).toBeInTheDocument();
    });

    it('shows edit and delete buttons as overlay when card is clickable', () => {
      const onEdit = vi.fn();
      const onDelete = vi.fn();
      const onClick = vi.fn();
      
      render(
        <KPICard 
          {...defaultProps} 
          isCustom={true} 
          onEdit={onEdit} 
          onDelete={onDelete}
          onClick={onClick}
        />
      );
      
      const editButton = screen.getByLabelText(/edit.*total revenue.*kpi/i);
      const deleteButton = screen.getByLabelText(/delete.*total revenue.*kpi/i);
      
      expect(editButton).toBeInTheDocument();
      expect(deleteButton).toBeInTheDocument();
      
      // Should be positioned as overlay
      expect(editButton.closest('.absolute')).toBeInTheDocument();
    });

    it('calls onEdit when edit button is clicked', () => {
      const onEdit = vi.fn();
      const onClick = vi.fn();
      
      render(
        <KPICard 
          {...defaultProps} 
          isCustom={true} 
          onEdit={onEdit} 
          onClick={onClick}
        />
      );
      
      const editButton = screen.getByLabelText(/edit.*total revenue.*kpi/i);
      fireEvent.click(editButton);
      
      expect(onEdit).toHaveBeenCalledTimes(1);
      expect(onClick).not.toHaveBeenCalled(); // Should not trigger card click
    });

    it('calls onDelete when delete button is clicked', () => {
      const onDelete = vi.fn();
      const onClick = vi.fn();
      
      render(
        <KPICard 
          {...defaultProps} 
          isCustom={true} 
          onDelete={onDelete} 
          onClick={onClick}
        />
      );
      
      const deleteButton = screen.getByLabelText(/delete.*total revenue.*kpi/i);
      fireEvent.click(deleteButton);
      
      expect(onDelete).toHaveBeenCalledTimes(1);
      expect(onClick).not.toHaveBeenCalled(); // Should not trigger card click
    });

    it('applies custom KPI styling', () => {
      render(<KPICard {...defaultProps} isCustom={true} />);
      
      const card = document.querySelector('.ring-1.ring-primary\\/20');
      expect(card).toBeInTheDocument();
    });

    it('does not show edit/delete buttons for non-custom KPIs', () => {
      render(<KPICard {...defaultProps} isCustom={false} />);
      
      expect(screen.queryByLabelText(/edit.*kpi/i)).not.toBeInTheDocument();
      expect(screen.queryByLabelText(/delete.*kpi/i)).not.toBeInTheDocument();
    });
  });

  describe('Click Interactions', () => {
    it('calls onClick when card is clicked', () => {
      const onClick = vi.fn();
      render(<KPICard {...defaultProps} onClick={onClick} />);
      
      const card = screen.getByRole('button');
      fireEvent.click(card);
      
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('applies clickable styling when onClick is provided', () => {
      const onClick = vi.fn();
      render(<KPICard {...defaultProps} onClick={onClick} />);
      
      const card = screen.getByRole('button');
      expect(card).toHaveClass('cursor-pointer');
    });

    it('does not apply clickable styling when onClick is not provided', () => {
      render(<KPICard {...defaultProps} />);
      
      const card = screen.getByText('Total Revenue').closest('div');
      expect(card).not.toHaveClass('cursor-pointer');
    });

    it('does not trigger onClick when loading', () => {
      const onClick = vi.fn();
      render(<KPICard {...defaultProps} onClick={onClick} loading={true} />);
      
      // Loading state doesn't render clickable card
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('does not trigger onClick when error state', () => {
      const onClick = vi.fn();
      render(<KPICard {...defaultProps} onClick={onClick} error="Error" />);
      
      // Error state doesn't render clickable card
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });
  });

  describe('Hover Animations', () => {
    it('applies hover classes for animations', () => {
      render(<KPICard {...defaultProps} onClick={() => {}} />);
      
      const card = screen.getByRole('button');
      expect(card).toHaveClass('hover:shadow-lg', 'hover:-translate-y-1', 'hover:scale-[1.02]');
    });

    it('includes transition classes for smooth animations', () => {
      render(<KPICard {...defaultProps} />);
      
      // Find the outermost card element
      const card = document.querySelector('.transition-all.duration-300.ease-in-out');
      expect(card).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA attributes for error state', () => {
      render(<KPICard {...defaultProps} error="Error message" />);
      
      const alert = screen.getByRole('alert');
      expect(alert).toBeInTheDocument();
    });

    it('has proper button roles for interactive elements', () => {
      const onClick = vi.fn();
      render(<KPICard {...defaultProps} onClick={onClick} />);
      
      const button = screen.getByRole('button');
      expect(button).toBeInTheDocument();
    });

    it('has proper button roles for edit/delete actions', () => {
      render(
        <KPICard 
          {...defaultProps} 
          isCustom={true} 
          onEdit={() => {}} 
          onDelete={() => {}} 
        />
      );
      
      const editButton = screen.getByLabelText(/edit.*kpi/i);
      const deleteButton = screen.getByLabelText(/delete.*kpi/i);
      expect(editButton).toBeInTheDocument();
      expect(deleteButton).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('handles zero values correctly', () => {
      render(<KPICard {...defaultProps} value={0} />);
      
      expect(screen.getByText('0')).toBeInTheDocument();
    });

    it('handles negative values correctly', () => {
      render(<KPICard {...defaultProps} value={-1500} />);
      
      expect(screen.getByText('-1,500')).toBeInTheDocument();
    });

    it('handles very large numbers correctly', () => {
      render(<KPICard {...defaultProps} value={999999999} />);
      
      expect(screen.getByText('999,999,999')).toBeInTheDocument();
    });

    it('handles empty string values', () => {
      render(<KPICard {...defaultProps} value="" />);
      
      expect(screen.getByText('Total Revenue')).toBeInTheDocument();
    });

    it('handles missing custom color gracefully', () => {
      render(<KPICard {...defaultProps} color="custom" />);
      
      // Should fallback to primary color
      const iconContainer = document.querySelector('svg')?.parentElement;
      expect(iconContainer).toBeInTheDocument();
    });

    it('truncates long titles', () => {
      const longTitle = 'This is a very long title that should be truncated';
      render(<KPICard {...defaultProps} title={longTitle} />);
      
      const titleElement = screen.getByText(longTitle);
      expect(titleElement).toHaveClass('truncate');
    });
  });
});