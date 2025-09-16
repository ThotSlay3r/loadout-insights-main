import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CustomKPIBuilder } from '../CustomKPIBuilder';
import { CustomKPIConfig } from '../../../lib/types/kpi';

const mockOnClose = vi.fn();
const mockOnSave = vi.fn();

const mockEditingKPI: CustomKPIConfig = {
  id: 'test-kpi',
  title: 'Test KPI',
  dataSource: 'loadouts',
  calculation: {
    type: 'count',
    field: 'id'
  },
  displayFormat: {
    type: 'number',
    decimals: 0,
    showTrend: true
  },
  color: '#18c3b2',
  icon: 'TrendingUp',
  position: 0,
  createdAt: new Date(),
  updatedAt: new Date()
};

describe('CustomKPIBuilder', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockOnSave.mockResolvedValue({ success: true });
  });

  describe('rendering', () => {
    it('should render create mode when no editing KPI provided', () => {
      render(
        <CustomKPIBuilder
          isOpen={true}
          onClose={mockOnClose}
          onSave={mockOnSave}
        />
      );

      expect(screen.getByText('Create Custom KPI')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /create kpi/i })).toBeInTheDocument();
    });

    it('should render edit mode when editing KPI provided', () => {
      render(
        <CustomKPIBuilder
          isOpen={true}
          onClose={mockOnClose}
          onSave={mockOnSave}
          editingKPI={mockEditingKPI}
        />
      );

      expect(screen.getByText('Edit Custom KPI')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /update kpi/i })).toBeInTheDocument();
    });

    it('should not render when closed', () => {
      render(
        <CustomKPIBuilder
          isOpen={false}
          onClose={mockOnClose}
          onSave={mockOnSave}
        />
      );

      expect(screen.queryByText('Create Custom KPI')).not.toBeInTheDocument();
    });

    it('should populate form fields when editing', () => {
      render(
        <CustomKPIBuilder
          isOpen={true}
          onClose={mockOnClose}
          onSave={mockOnSave}
          editingKPI={mockEditingKPI}
        />
      );

      expect(screen.getByDisplayValue('Test KPI')).toBeInTheDocument();
      expect(screen.getAllByDisplayValue('#18c3b2')).toHaveLength(2); // Color picker and text input
    });
  });

  describe('form interactions', () => {
    it('should update title field', async () => {
      const user = userEvent.setup();
      
      render(
        <CustomKPIBuilder
          isOpen={true}
          onClose={mockOnClose}
          onSave={mockOnSave}
        />
      );

      const titleInput = screen.getByLabelText(/title/i);
      await user.clear(titleInput);
      await user.type(titleInput, 'New KPI Title');

      expect(titleInput).toHaveValue('New KPI Title');
    });

    it('should update color picker', async () => {
      const user = userEvent.setup();
      
      render(
        <CustomKPIBuilder
          isOpen={true}
          onClose={mockOnClose}
          onSave={mockOnSave}
        />
      );

      const colorInputs = screen.getAllByDisplayValue('#18c3b2');
      const textColorInput = colorInputs.find(input => input.getAttribute('type') !== 'color');
      
      if (textColorInput) {
        await user.clear(textColorInput);
        await user.type(textColorInput, '#ff6b6b');
        expect(textColorInput).toHaveValue('#ff6b6b');
      }
    });
  });

  describe('filters', () => {
    it('should add new filter', async () => {
      const user = userEvent.setup();
      
      render(
        <CustomKPIBuilder
          isOpen={true}
          onClose={mockOnClose}
          onSave={mockOnSave}
        />
      );

      const addFilterButton = screen.getByRole('button', { name: /add filter/i });
      await user.click(addFilterButton);

      expect(screen.getByPlaceholderText('Value')).toBeInTheDocument();
    });

    it('should show no filters message initially', () => {
      render(
        <CustomKPIBuilder
          isOpen={true}
          onClose={mockOnClose}
          onSave={mockOnSave}
        />
      );

      expect(screen.getByText('No filters configured')).toBeInTheDocument();
    });
  });

  describe('form submission', () => {
    it('should call onSave when save button is clicked', async () => {
      const user = userEvent.setup();
      
      render(
        <CustomKPIBuilder
          isOpen={true}
          onClose={mockOnClose}
          onSave={mockOnSave}
        />
      );

      // Fill in title field
      await user.type(screen.getByLabelText(/title/i), 'Test KPI');

      const saveButton = screen.getByRole('button', { name: /create kpi/i });
      await user.click(saveButton);

      expect(mockOnSave).toHaveBeenCalled();
    });

    it('should close dialog on successful save', async () => {
      const user = userEvent.setup();
      
      render(
        <CustomKPIBuilder
          isOpen={true}
          onClose={mockOnClose}
          onSave={mockOnSave}
        />
      );

      const saveButton = screen.getByRole('button', { name: /create kpi/i });
      await user.click(saveButton);

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled();
      });
    });

    it('should display validation errors', async () => {
      const user = userEvent.setup();
      
      mockOnSave.mockResolvedValue({
        success: false,
        errors: [{ field: 'title', message: 'Title is required' }]
      });

      render(
        <CustomKPIBuilder
          isOpen={true}
          onClose={mockOnClose}
          onSave={mockOnSave}
        />
      );

      const saveButton = screen.getByRole('button', { name: /create kpi/i });
      await user.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Title is required')).toBeInTheDocument();
      });

      expect(mockOnClose).not.toHaveBeenCalled();
    });

    it('should show loading state during save', async () => {
      const user = userEvent.setup();
      
      // Mock a delayed save
      mockOnSave.mockImplementation(() => new Promise(resolve => 
        setTimeout(() => resolve({ success: true }), 100)
      ));

      render(
        <CustomKPIBuilder
          isOpen={true}
          onClose={mockOnClose}
          onSave={mockOnSave}
        />
      );

      const saveButton = screen.getByRole('button', { name: /create kpi/i });
      await user.click(saveButton);

      expect(screen.getByText('Saving...')).toBeInTheDocument();
      expect(saveButton).toBeDisabled();

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled();
      });
    });
  });

  describe('preview', () => {
    it('should show preview with form data', async () => {
      const user = userEvent.setup();
      
      render(
        <CustomKPIBuilder
          isOpen={true}
          onClose={mockOnClose}
          onSave={mockOnSave}
        />
      );

      await user.type(screen.getByLabelText(/title/i), 'Preview KPI');

      expect(screen.getByText('Preview KPI')).toBeInTheDocument();
      expect(screen.getByText('1,234')).toBeInTheDocument(); // Mock value
    });

    it('should show trend badge when trend is enabled', () => {
      render(
        <CustomKPIBuilder
          isOpen={true}
          onClose={mockOnClose}
          onSave={mockOnSave}
        />
      );

      expect(screen.getByText('+5.2%')).toBeInTheDocument();
    });
  });

  describe('cancel functionality', () => {
    it('should call onClose when cancel button clicked', async () => {
      const user = userEvent.setup();
      
      render(
        <CustomKPIBuilder
          isOpen={true}
          onClose={mockOnClose}
          onSave={mockOnSave}
        />
      );

      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      await user.click(cancelButton);

      expect(mockOnClose).toHaveBeenCalled();
    });

    it('should call onClose when dialog is closed via overlay', async () => {
      render(
        <CustomKPIBuilder
          isOpen={true}
          onClose={mockOnClose}
          onSave={mockOnSave}
        />
      );

      // Simulate ESC key press to close dialog
      fireEvent.keyDown(document, { key: 'Escape', code: 'Escape' });

      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  describe('form reset', () => {
    it('should reset form when switching from edit to create mode', () => {
      const { rerender } = render(
        <CustomKPIBuilder
          isOpen={true}
          onClose={mockOnClose}
          onSave={mockOnSave}
          editingKPI={mockEditingKPI}
        />
      );

      expect(screen.getByDisplayValue('Test KPI')).toBeInTheDocument();

      rerender(
        <CustomKPIBuilder
          isOpen={true}
          onClose={mockOnClose}
          onSave={mockOnSave}
          editingKPI={null}
        />
      );

      expect(screen.queryByDisplayValue('Test KPI')).not.toBeInTheDocument();
    });
  });
});