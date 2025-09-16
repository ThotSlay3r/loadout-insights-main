import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach } from 'vitest';
import { TopSKUsTable } from '../TopSKUsTable';
import { SKUPerformance } from '@/lib/types/analytics';

const mockSKUData: SKUPerformance[] = [
  {
    sku: 'WDG-001',
    name: 'Premium Widget Pro',
    deliveredQuantity: 2500,
    deliveryFrequency: 45,
    revenue: 62475.00,
    trend: 12.5,
    category: 'Electronics'
  },
  {
    sku: 'GAD-205',
    name: 'Smart Gadget Deluxe',
    deliveredQuantity: 1200,
    deliveryFrequency: 28,
    revenue: 107988.00,
    trend: 8.3,
    category: 'Electronics'
  },
  {
    sku: 'TOL-150',
    name: 'Professional Tool Set',
    deliveredQuantity: 450,
    deliveryFrequency: 15,
    revenue: 67495.50,
    trend: -2.1,
    category: 'Tools'
  },
  {
    sku: 'SUP-300',
    name: 'Office Supplies Bundle',
    deliveredQuantity: 800,
    deliveryFrequency: 32,
    revenue: 25600.00,
    trend: 5.7,
    category: 'Office'
  },
  {
    sku: 'HRD-400',
    name: 'Heavy Duty Equipment',
    deliveredQuantity: 150,
    deliveryFrequency: 8,
    revenue: 89250.00,
    trend: -5.2,
    category: 'Tools'
  }
];

describe('TopSKUsTable', () => {
  beforeEach(() => {
    // Reset any global state if needed
  });

  describe('Basic Rendering', () => {
    it('renders the table with data', () => {
      render(<TopSKUsTable data={mockSKUData} />);
      
      expect(screen.getByText('Top Performing SKUs')).toBeInTheDocument();
      expect(screen.getByText('WDG-001')).toBeInTheDocument();
      expect(screen.getByText('Premium Widget Pro')).toBeInTheDocument();
      
      // Use getAllByText since there are multiple "Electronics" badges
      const electronicsBadges = screen.getAllByText('Electronics');
      expect(electronicsBadges.length).toBeGreaterThan(0);
    });

    it('displays all table headers', () => {
      render(<TopSKUsTable data={mockSKUData} />);
      
      expect(screen.getByText('SKU')).toBeInTheDocument();
      expect(screen.getByText('Product Name')).toBeInTheDocument();
      expect(screen.getByText('Category')).toBeInTheDocument();
      expect(screen.getByText('Quantity')).toBeInTheDocument();
      expect(screen.getByText('Frequency')).toBeInTheDocument();
      expect(screen.getByText('Revenue')).toBeInTheDocument();
      expect(screen.getByText('Trend')).toBeInTheDocument();
    });

    it('formats currency values correctly', () => {
      render(<TopSKUsTable data={mockSKUData} />);
      
      expect(screen.getByText('$62,475.00')).toBeInTheDocument();
      expect(screen.getByText('$107,988.00')).toBeInTheDocument();
    });

    it('formats number values correctly', () => {
      render(<TopSKUsTable data={mockSKUData} />);
      
      expect(screen.getByText('2,500')).toBeInTheDocument();
      expect(screen.getByText('1,200')).toBeInTheDocument();
    });

    it('displays trend indicators correctly', () => {
      render(<TopSKUsTable data={mockSKUData} />);
      
      expect(screen.getByText('+12.5%')).toBeInTheDocument();
      expect(screen.getByText('-2.1%')).toBeInTheDocument();
    });
  });

  describe('Loading and Error States', () => {
    it('shows loading skeleton when loading is true', () => {
      render(<TopSKUsTable data={[]} loading={true} />);
      
      const skeletons = document.querySelectorAll('.animate-pulse');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('displays error message when error prop is provided', () => {
      const errorMessage = 'Failed to load SKU data';
      render(<TopSKUsTable data={[]} error={errorMessage} />);
      
      expect(screen.getByText('Error loading SKU data')).toBeInTheDocument();
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });

    it('shows empty state when no data is provided', () => {
      render(<TopSKUsTable data={[]} />);
      
      expect(screen.getByText('No SKU data available')).toBeInTheDocument();
    });

    it('shows no results message when search returns no matches', async () => {
      const user = userEvent.setup();
      render(<TopSKUsTable data={mockSKUData} />);
      
      const searchInput = screen.getByPlaceholderText('Search SKUs...');
      await user.type(searchInput, 'nonexistent');
      
      expect(screen.getByText('No SKUs match your search criteria')).toBeInTheDocument();
    });
  });

  describe('Search Functionality', () => {
    it('filters data by SKU when searching', async () => {
      const user = userEvent.setup();
      render(<TopSKUsTable data={mockSKUData} />);
      
      const searchInput = screen.getByPlaceholderText('Search SKUs...');
      await user.type(searchInput, 'WDG');
      
      expect(screen.getByText('WDG-001')).toBeInTheDocument();
      expect(screen.queryByText('GAD-205')).not.toBeInTheDocument();
    });

    it('filters data by product name when searching', async () => {
      const user = userEvent.setup();
      render(<TopSKUsTable data={mockSKUData} />);
      
      const searchInput = screen.getByPlaceholderText('Search SKUs...');
      await user.type(searchInput, 'Widget');
      
      expect(screen.getByText('Premium Widget Pro')).toBeInTheDocument();
      expect(screen.queryByText('Smart Gadget Deluxe')).not.toBeInTheDocument();
    });

    it('search is case insensitive', async () => {
      const user = userEvent.setup();
      render(<TopSKUsTable data={mockSKUData} />);
      
      const searchInput = screen.getByPlaceholderText('Search SKUs...');
      await user.type(searchInput, 'widget');
      
      expect(screen.getByText('Premium Widget Pro')).toBeInTheDocument();
    });

    it('resets to first page when searching', async () => {
      const user = userEvent.setup();
      // Create enough data to have multiple pages
      const largeDataset = Array.from({ length: 30 }, (_, i) => ({
        ...mockSKUData[0],
        sku: `SKU-${i.toString().padStart(3, '0')}`,
        name: `Product ${i}`
      }));
      
      render(<TopSKUsTable data={largeDataset} />);
      
      // Go to page 2
      const page2Button = screen.getByText('2');
      await user.click(page2Button);
      
      // Search for something
      const searchInput = screen.getByPlaceholderText('Search SKUs...');
      await user.type(searchInput, 'SKU-001');
      
      // Should be back on page 1
      expect(screen.getByText('1-1 of 1')).toBeInTheDocument();
    });
  });

  describe('Category Filtering', () => {
    it('filters data by category', async () => {
      const user = userEvent.setup();
      render(<TopSKUsTable data={mockSKUData} />);
      
      // Find category select by text content
      const categorySelect = screen.getByText('All Categories').closest('button');
      expect(categorySelect).toBeTruthy();
      await user.click(categorySelect!);
      
      await waitFor(() => {
        const electronicsOption = screen.getByText('Electronics');
        expect(electronicsOption).toBeInTheDocument();
      });
      
      const electronicsOption = screen.getByText('Electronics');
      await user.click(electronicsOption);
      
      expect(screen.getByText('WDG-001')).toBeInTheDocument();
      expect(screen.getByText('GAD-205')).toBeInTheDocument();
      expect(screen.queryByText('TOL-150')).not.toBeInTheDocument();
    });

    it('shows all categories in filter dropdown', async () => {
      const user = userEvent.setup();
      render(<TopSKUsTable data={mockSKUData} />);
      
      const categorySelect = screen.getByText('All Categories').closest('button');
      expect(categorySelect).toBeTruthy();
      await user.click(categorySelect!);
      
      await waitFor(() => {
        expect(screen.getByText('Electronics')).toBeInTheDocument();
        expect(screen.getByText('Tools')).toBeInTheDocument();
        expect(screen.getByText('Office')).toBeInTheDocument();
      });
    });

    it('resets to first page when filtering by category', async () => {
      const user = userEvent.setup();
      // Create enough data to have multiple pages
      const largeDataset = Array.from({ length: 30 }, (_, i) => ({
        ...mockSKUData[0],
        sku: `SKU-${i.toString().padStart(3, '0')}`,
        name: `Product ${i}`,
        category: i % 2 === 0 ? 'Electronics' : 'Tools'
      }));
      
      render(<TopSKUsTable data={largeDataset} />);
      
      // Go to page 2
      const page2Button = screen.getByText('2');
      await user.click(page2Button);
      
      // Filter by category
      const categorySelect = screen.getByText('All Categories').closest('button');
      expect(categorySelect).toBeTruthy();
      await user.click(categorySelect!);
      
      await waitFor(() => {
        const electronicsOption = screen.getByText('Electronics');
        expect(electronicsOption).toBeInTheDocument();
      });
      
      const electronicsOption = screen.getByText('Electronics');
      await user.click(electronicsOption);
      
      // Should be back on page 1
      const paginationText = screen.getByText(/1-\d+ of \d+/);
      expect(paginationText).toBeInTheDocument();
    });
  });

  describe('Sorting Functionality', () => {
    it('sorts by SKU in ascending order', async () => {
      const user = userEvent.setup();
      render(<TopSKUsTable data={mockSKUData} />);
      
      const skuHeader = screen.getByText('SKU');
      await user.click(skuHeader);
      
      const rows = screen.getAllByRole('row');
      const firstDataRow = rows[1]; // Skip header row
      expect(firstDataRow).toHaveTextContent('GAD-205');
    });

    it('sorts by revenue in descending order by default', () => {
      render(<TopSKUsTable data={mockSKUData} />);
      
      const rows = screen.getAllByRole('row');
      const firstDataRow = rows[1]; // Skip header row
      expect(firstDataRow).toHaveTextContent('GAD-205'); // Highest revenue
    });

    it('toggles sort direction when clicking same header twice', async () => {
      const user = userEvent.setup();
      render(<TopSKUsTable data={mockSKUData} />);
      
      const quantityHeader = screen.getByText('Quantity');
      
      // First click - ascending
      await user.click(quantityHeader);
      let rows = screen.getAllByRole('row');
      let firstDataRow = rows[1];
      expect(firstDataRow).toHaveTextContent('HRD-400'); // Lowest quantity
      
      // Second click - descending
      await user.click(quantityHeader);
      rows = screen.getAllByRole('row');
      firstDataRow = rows[1];
      expect(firstDataRow).toHaveTextContent('WDG-001'); // Highest quantity
    });

    it('sorts by trend correctly', async () => {
      const user = userEvent.setup();
      render(<TopSKUsTable data={mockSKUData} />);
      
      const trendHeader = screen.getByText('Trend');
      await user.click(trendHeader);
      
      const rows = screen.getAllByRole('row');
      const firstDataRow = rows[1];
      expect(firstDataRow).toHaveTextContent('-5.2%'); // Most negative trend
    });

    it('resets to first page when sorting', async () => {
      const user = userEvent.setup();
      // Create enough data to have multiple pages
      const largeDataset = Array.from({ length: 30 }, (_, i) => ({
        ...mockSKUData[0],
        sku: `SKU-${i.toString().padStart(3, '0')}`,
        name: `Product ${i}`,
        deliveredQuantity: i * 100
      }));
      
      render(<TopSKUsTable data={largeDataset} />);
      
      // Go to page 2
      const page2Button = screen.getByText('2');
      await user.click(page2Button);
      
      // Sort by quantity
      const quantityHeader = screen.getByText('Quantity');
      await user.click(quantityHeader);
      
      // Should be back on page 1
      const paginationText = screen.getByText(/1-\d+ of \d+/);
      expect(paginationText).toBeInTheDocument();
    });
  });

  describe('Pagination', () => {
    const createLargeDataset = (size: number) => 
      Array.from({ length: size }, (_, i) => ({
        ...mockSKUData[0],
        sku: `SKU-${i.toString().padStart(3, '0')}`,
        name: `Product ${i}`,
        deliveredQuantity: i * 100,
        revenue: i * 1000
      }));

    it('displays correct pagination info', () => {
      const largeDataset = createLargeDataset(100);
      render(<TopSKUsTable data={largeDataset} />);
      
      expect(screen.getByText('1-25 of 100')).toBeInTheDocument();
    });

    it('navigates to next page', async () => {
      const user = userEvent.setup();
      const largeDataset = createLargeDataset(50);
      render(<TopSKUsTable data={largeDataset} />);
      
      // Find the next button by looking for ChevronRight icon
      const nextButton = document.querySelector('svg.lucide-chevron-right')?.closest('button');
      expect(nextButton).toBeTruthy();
      await user.click(nextButton!);
      
      expect(screen.getByText('26-50 of 50')).toBeInTheDocument();
    });

    it('navigates to previous page', async () => {
      const user = userEvent.setup();
      const largeDataset = createLargeDataset(50);
      render(<TopSKUsTable data={largeDataset} />);
      
      // Go to page 2 first
      const nextButton = document.querySelector('svg.lucide-chevron-right')?.closest('button');
      expect(nextButton).toBeTruthy();
      await user.click(nextButton!);
      
      // Then go back to page 1
      const prevButton = document.querySelector('svg.lucide-chevron-left')?.closest('button');
      expect(prevButton).toBeTruthy();
      await user.click(prevButton!);
      
      expect(screen.getByText('1-25 of 50')).toBeInTheDocument();
    });

    it('disables previous button on first page', () => {
      const largeDataset = createLargeDataset(50);
      render(<TopSKUsTable data={largeDataset} />);
      
      const prevButton = document.querySelector('svg.lucide-chevron-left')?.closest('button');
      expect(prevButton).toBeTruthy();
      expect(prevButton).toBeDisabled();
    });

    it('disables next button on last page', async () => {
      const user = userEvent.setup();
      const largeDataset = createLargeDataset(50);
      render(<TopSKUsTable data={largeDataset} />);
      
      // Go to last page
      const nextButton = document.querySelector('svg.lucide-chevron-right')?.closest('button');
      expect(nextButton).toBeTruthy();
      await user.click(nextButton!);
      
      expect(nextButton).toBeDisabled();
    });

    it('changes items per page', async () => {
      const user = userEvent.setup();
      const largeDataset = createLargeDataset(100);
      render(<TopSKUsTable data={largeDataset} />);
      
      // Find the items per page select by looking for "25" text
      const itemsPerPageSelect = screen.getByText('25').closest('button');
      expect(itemsPerPageSelect).toBeTruthy();
      await user.click(itemsPerPageSelect!);
      
      await waitFor(() => {
        const option50 = screen.getByText('50');
        expect(option50).toBeInTheDocument();
      });
      
      const option50 = screen.getByText('50');
      await user.click(option50);
      
      expect(screen.getByText('1-50 of 100')).toBeInTheDocument();
    });

    it('resets to first page when changing items per page', async () => {
      const user = userEvent.setup();
      const largeDataset = createLargeDataset(100);
      render(<TopSKUsTable data={largeDataset} />);
      
      // Go to page 2
      const page2Button = screen.getByText('2');
      await user.click(page2Button);
      
      // Change items per page
      const itemsPerPageSelect = screen.getByText('25').closest('button');
      expect(itemsPerPageSelect).toBeTruthy();
      await user.click(itemsPerPageSelect!);
      
      await waitFor(() => {
        const option50 = screen.getByText('50');
        expect(option50).toBeInTheDocument();
      });
      
      const option50 = screen.getByText('50');
      await user.click(option50);
      
      // Should be back on page 1
      expect(screen.getByText('1-50 of 100')).toBeInTheDocument();
    });

    it('displays correct page numbers', () => {
      const largeDataset = createLargeDataset(125); // 5 pages with 25 items per page
      render(<TopSKUsTable data={largeDataset} />);
      
      expect(screen.getByText('1')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument();
      expect(screen.getByText('4')).toBeInTheDocument();
      expect(screen.getByText('5')).toBeInTheDocument();
    });
  });

  describe('Responsive Design', () => {
    it('applies correct CSS classes for responsive behavior', () => {
      render(<TopSKUsTable data={mockSKUData} />);
      
      // Check for responsive classes in filters
      const filtersContainer = document.querySelector('.flex.flex-col.sm\\:flex-row');
      expect(filtersContainer).toBeInTheDocument();
      
      // Check for overflow handling on table
      const tableContainer = document.querySelector('.overflow-x-auto');
      expect(tableContainer).toBeInTheDocument();
    });

    it('has minimum widths set for table columns', () => {
      render(<TopSKUsTable data={mockSKUData} />);
      
      const skuHeader = screen.getByText('SKU').closest('th');
      expect(skuHeader).toHaveClass('min-w-[120px]');
      
      const nameHeader = screen.getByText('Product Name').closest('th');
      expect(nameHeader).toHaveClass('min-w-[200px]');
    });
  });

  describe('Performance Calculations', () => {
    it('calculates and displays performance metrics correctly', () => {
      const testData: SKUPerformance[] = [
        {
          sku: 'TEST-001',
          name: 'Test Product',
          deliveredQuantity: 1000,
          deliveryFrequency: 20,
          revenue: 50000.00,
          trend: 15.5,
          category: 'Test'
        }
      ];
      
      render(<TopSKUsTable data={testData} />);
      
      expect(screen.getByText('1,000')).toBeInTheDocument();
      expect(screen.getByText('20')).toBeInTheDocument();
      expect(screen.getByText('$50,000.00')).toBeInTheDocument();
      expect(screen.getByText('+15.5%')).toBeInTheDocument();
    });

    it('handles zero and negative values correctly', () => {
      const testData: SKUPerformance[] = [
        {
          sku: 'TEST-002',
          name: 'Test Product 2',
          deliveredQuantity: 0,
          deliveryFrequency: 0,
          revenue: 0,
          trend: 0,
          category: 'Test'
        }
      ];
      
      render(<TopSKUsTable data={testData} />);
      
      // Use getAllByText since there are multiple "0" values in the table
      const zeroValues = screen.getAllByText('0');
      expect(zeroValues.length).toBeGreaterThan(0);
      expect(screen.getByText('$0.00')).toBeInTheDocument();
      expect(screen.getByText('0.0%')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA labels and roles', () => {
      render(<TopSKUsTable data={mockSKUData} />);
      
      const table = screen.getByRole('table');
      expect(table).toBeInTheDocument();
      
      const columnHeaders = screen.getAllByRole('columnheader');
      expect(columnHeaders).toHaveLength(7);
      
      const rows = screen.getAllByRole('row');
      expect(rows.length).toBeGreaterThan(1); // Header + data rows
    });

    it('supports keyboard navigation for sortable headers', async () => {
      const user = userEvent.setup();
      render(<TopSKUsTable data={mockSKUData} />);
      
      const skuHeader = screen.getByText('SKU');
      skuHeader.focus();
      
      await user.keyboard('{Enter}');
      
      // Should trigger sort
      const rows = screen.getAllByRole('row');
      const firstDataRow = rows[1];
      expect(firstDataRow).toHaveTextContent('GAD-205');
    });
  });
});