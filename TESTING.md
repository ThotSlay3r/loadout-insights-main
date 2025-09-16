# Testing Guide

This guide covers the comprehensive testing strategy for the Loadout Dashboard, including unit tests, integration tests, and end-to-end testing approaches.

## 📋 Table of Contents

- [Testing Philosophy](#testing-philosophy)
- [Testing Stack](#testing-stack)
- [Running Tests](#running-tests)
- [Test Structure](#test-structure)
- [Unit Testing](#unit-testing)
- [Integration Testing](#integration-testing)
- [Component Testing](#component-testing)
- [Hook Testing](#hook-testing)
- [API Testing](#api-testing)
- [Visual Testing](#visual-testing)
- [Performance Testing](#performance-testing)
- [Test Coverage](#test-coverage)
- [Best Practices](#best-practices)
- [Troubleshooting](#troubleshooting)

## 🎯 Testing Philosophy

Our testing approach follows the testing pyramid:

```
    /\
   /  \     E2E Tests (Few)
  /____\    
 /      \   Integration Tests (Some)
/__________\ Unit Tests (Many)
```

### Testing Principles

1. **Fast Feedback**: Tests should run quickly and provide immediate feedback
2. **Reliable**: Tests should be deterministic and not flaky
3. **Maintainable**: Tests should be easy to understand and modify
4. **Comprehensive**: Critical paths should have high test coverage
5. **Realistic**: Tests should simulate real user interactions

## 🛠️ Testing Stack

### Core Testing Libraries

- **Vitest**: Fast unit test runner with native TypeScript support
- **React Testing Library**: Component testing with user-centric approach
- **Jest DOM**: Custom matchers for DOM testing
- **MSW (Mock Service Worker)**: API mocking for integration tests
- **User Event**: Realistic user interaction simulation

### Configuration Files

- `vitest.config.ts`: Vitest configuration
- `src/test/setup.ts`: Test environment setup
- `src/test/utils.tsx`: Testing utilities and custom render functions

## 🏃‍♂️ Running Tests

### Basic Commands

```bash
# Run all tests in watch mode
npm run test

# Run tests once (CI mode)
npm run test:run

# Run tests with UI interface
npm run test:ui

# Run specific test file
npm run test -- LoadoutDashboard.test.tsx

# Run tests matching pattern
npm run test -- --grep "KPI"

# Run tests with coverage
npm run test -- --coverage

# Run tests in specific directory
npm run test -- src/components/dashboard
```

### Advanced Options

```bash
# Run tests with verbose output
npm run test -- --reporter=verbose

# Run tests with specific timeout
npm run test -- --testTimeout=10000

# Run tests in parallel
npm run test -- --threads

# Run tests with debugging
npm run test -- --inspect-brk
```

## 📁 Test Structure

### File Organization

```
src/
├── components/
│   ├── dashboard/
│   │   ├── KPICard.tsx
│   │   └── __tests__/
│   │       └── KPICard.test.tsx
├── hooks/
│   ├── use-loadout-data.tsx
│   └── __tests__/
│       └── use-loadout-data.test.tsx
├── lib/
│   ├── utils/
│   │   ├── calculations.ts
│   │   └── __tests__/
│   │       └── calculations.test.ts
└── test/
    ├── setup.ts
    ├── utils.tsx
    └── mocks/
        ├── handlers.ts
        └── server.ts
```

### Naming Conventions

- Test files: `ComponentName.test.tsx` or `functionName.test.ts`
- Test directories: `__tests__/`
- Mock files: `ComponentName.mock.ts`
- Test utilities: `test-utils.tsx`

## 🧪 Unit Testing

### Testing Pure Functions

```typescript
// src/lib/utils/__tests__/calculations.test.ts
import { calculateKPI, formatCurrency } from '../calculations';

describe('calculations', () => {
  describe('calculateKPI', () => {
    it('calculates sum correctly', () => {
      const data = [10, 20, 30];
      const result = calculateKPI(data, 'sum');
      expect(result).toBe(60);
    });

    it('calculates average correctly', () => {
      const data = [10, 20, 30];
      const result = calculateKPI(data, 'average');
      expect(result).toBe(20);
    });

    it('handles empty array', () => {
      const data: number[] = [];
      const result = calculateKPI(data, 'sum');
      expect(result).toBe(0);
    });

    it('handles invalid calculation type', () => {
      const data = [10, 20, 30];
      expect(() => calculateKPI(data, 'invalid' as any)).toThrow();
    });
  });

  describe('formatCurrency', () => {
    it('formats positive numbers correctly', () => {
      expect(formatCurrency(1234.56)).toBe('$1,234.56');
    });

    it('formats negative numbers correctly', () => {
      expect(formatCurrency(-1234.56)).toBe('-$1,234.56');
    });

    it('formats zero correctly', () => {
      expect(formatCurrency(0)).toBe('$0.00');
    });

    it('handles different currencies', () => {
      expect(formatCurrency(1234.56, 'EUR')).toBe('€1,234.56');
    });
  });
});
```

### Testing TypeScript Types

```typescript
// src/lib/types/__tests__/loadout.test.ts
import { Loadout, LoadoutStatus } from '../loadout';

describe('Loadout types', () => {
  it('creates valid loadout object', () => {
    const loadout: Loadout = {
      id: 'test-id',
      loadout_number: 'LD-001',
      status: LoadoutStatus.CREATED,
      created_at: new Date(),
      estimated_delivery_at: new Date(),
      customer: {
        id: 'customer-1',
        name: 'Test Customer',
        address: {
          street: '123 Main St',
          city: 'Test City',
          state: 'TS',
          zip_code: '12345',
          country: 'US'
        }
      },
      items: [],
      invoice: {} as any,
      delivery: {} as any
    };

    expect(loadout.id).toBe('test-id');
    expect(loadout.status).toBe(LoadoutStatus.CREATED);
  });

  it('validates loadout status enum', () => {
    const validStatuses = Object.values(LoadoutStatus);
    expect(validStatuses).toContain('created');
    expect(validStatuses).toContain('in-progress');
    expect(validStatuses).toContain('delivered');
    expect(validStatuses).toContain('cancelled');
  });
});
```

## 🔗 Integration Testing

### Testing Component Integration

```typescript
// src/pages/dashboard/__tests__/LoadoutDashboard.test.tsx
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LoadoutDashboard } from '../LoadoutDashboard';
import { server } from '../../../test/mocks/server';

// Setup MSW server
beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const renderWithProviders = (component: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  });

  return render(
    <QueryClientProvider client={queryClient}>
      {component}
    </QueryClientProvider>
  );
};

describe('LoadoutDashboard Integration', () => {
  it('loads and displays dashboard data', async () => {
    renderWithProviders(<LoadoutDashboard />);

    // Check loading state
    expect(screen.getByText('Loading...')).toBeInTheDocument();

    // Wait for data to load
    await waitFor(() => {
      expect(screen.getByText('Total Loadouts')).toBeInTheDocument();
    });

    // Check KPI cards are displayed
    expect(screen.getByText('150')).toBeInTheDocument(); // Total loadouts
    expect(screen.getByText('120')).toBeInTheDocument(); // Delivered loadouts
  });

  it('handles API errors gracefully', async () => {
    // Mock API error
    server.use(
      rest.get('/api/loadouts', (req, res, ctx) => {
        return res(ctx.status(500), ctx.json({ error: 'Server error' }));
      })
    );

    renderWithProviders(<LoadoutDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Error loading dashboard data')).toBeInTheDocument();
    });
  });

  it('updates data when filters change', async () => {
    renderWithProviders(<LoadoutDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Total Loadouts')).toBeInTheDocument();
    });

    // Change filter
    const statusFilter = screen.getByRole('combobox', { name: /status/i });
    fireEvent.click(statusFilter);
    fireEvent.click(screen.getByText('Delivered'));

    // Wait for filtered data
    await waitFor(() => {
      expect(screen.getByText('120')).toBeInTheDocument(); // Filtered count
    });
  });
});
```

## 🎨 Component Testing

### Testing React Components

```typescript
// src/components/shared/__tests__/KPICard.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { DollarSign } from 'lucide-react';
import { KPICard } from '../KPICard';

describe('KPICard', () => {
  const defaultProps = {
    title: 'Total Revenue',
    value: 150000,
    unit: '$',
    icon: DollarSign
  };

  it('renders basic KPI information', () => {
    render(<KPICard {...defaultProps} />);

    expect(screen.getByText('Total Revenue')).toBeInTheDocument();
    expect(screen.getByText('$150,000')).toBeInTheDocument();
  });

  it('displays trend information when provided', () => {
    render(
      <KPICard
        {...defaultProps}
        change={12.5}
        trend="up"
      />
    );

    expect(screen.getByText('+12.5%')).toBeInTheDocument();
    expect(screen.getByTestId('trend-up-icon')).toBeInTheDocument();
  });

  it('handles loading state', () => {
    render(<KPICard {...defaultProps} loading={true} />);

    expect(screen.getByTestId('kpi-skeleton')).toBeInTheDocument();
    expect(screen.queryByText('Total Revenue')).not.toBeInTheDocument();
  });

  it('displays error state', () => {
    render(<KPICard {...defaultProps} error="Failed to load data" />);

    expect(screen.getByText('Error')).toBeInTheDocument();
    expect(screen.getByText('Failed to load data')).toBeInTheDocument();
  });

  it('handles click events', () => {
    const onClickMock = jest.fn();
    render(<KPICard {...defaultProps} onClick={onClickMock} />);

    fireEvent.click(screen.getByRole('button'));
    expect(onClickMock).toHaveBeenCalledTimes(1);
  });

  it('supports custom colors', () => {
    render(
      <KPICard
        {...defaultProps}
        color="custom"
        customColor="#ff0000"
      />
    );

    const card = screen.getByTestId('kpi-card');
    expect(card).toHaveStyle('--kpi-color: #ff0000');
  });

  it('renders edit and delete buttons for custom KPIs', () => {
    const onEditMock = jest.fn();
    const onDeleteMock = jest.fn();

    render(
      <KPICard
        {...defaultProps}
        isCustom={true}
        onEdit={onEditMock}
        onDelete={onDeleteMock}
      />
    );

    expect(screen.getByRole('button', { name: /edit/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /delete/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /edit/i }));
    expect(onEditMock).toHaveBeenCalledTimes(1);
  });
});
```

### Testing Form Components

```typescript
// src/components/dashboard/__tests__/CustomKPIBuilder.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CustomKPIBuilder } from '../CustomKPIBuilder';

describe('CustomKPIBuilder', () => {
  const user = userEvent.setup();

  it('renders form fields correctly', () => {
    render(<CustomKPIBuilder onSave={jest.fn()} onCancel={jest.fn()} />);

    expect(screen.getByLabelText(/kpi title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/data source/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/calculation type/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
  });

  it('validates required fields', async () => {
    const onSaveMock = jest.fn();
    render(<CustomKPIBuilder onSave={onSaveMock} onCancel={jest.fn()} />);

    // Try to save without filling required fields
    await user.click(screen.getByRole('button', { name: /save/i }));

    await waitFor(() => {
      expect(screen.getByText('Title is required')).toBeInTheDocument();
    });

    expect(onSaveMock).not.toHaveBeenCalled();
  });

  it('creates KPI configuration correctly', async () => {
    const onSaveMock = jest.fn();
    render(<CustomKPIBuilder onSave={onSaveMock} onCancel={jest.fn()} />);

    // Fill form
    await user.type(screen.getByLabelText(/kpi title/i), 'Custom Revenue');
    await user.selectOptions(screen.getByLabelText(/data source/i), 'invoices');
    await user.selectOptions(screen.getByLabelText(/calculation type/i), 'sum');
    await user.type(screen.getByLabelText(/field/i), 'total_amount');

    // Save
    await user.click(screen.getByRole('button', { name: /save/i }));

    await waitFor(() => {
      expect(onSaveMock).toHaveBeenCalledWith({
        title: 'Custom Revenue',
        dataSource: 'invoices',
        calculation: {
          type: 'sum',
          field: 'total_amount'
        },
        // ... other expected properties
      });
    });
  });

  it('handles cancel action', async () => {
    const onCancelMock = jest.fn();
    render(<CustomKPIBuilder onSave={jest.fn()} onCancel={onCancelMock} />);

    await user.click(screen.getByRole('button', { name: /cancel/i }));
    expect(onCancelMock).toHaveBeenCalledTimes(1);
  });
});
```

## 🪝 Hook Testing

### Testing Custom Hooks

```typescript
// src/hooks/__tests__/use-loadout-data.test.tsx
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useLoadoutData } from '../use-loadout-data';
import { server } from '../../test/mocks/server';

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  });

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

describe('useLoadoutData', () => {
  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  it('fetches loadout data successfully', async () => {
    const { result } = renderHook(() => useLoadoutData(), {
      wrapper: createWrapper()
    });

    expect(result.current.loading).toBe(true);
    expect(result.current.data).toBeUndefined();
    expect(result.current.error).toBeNull();

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toBeDefined();
    expect(result.current.data?.loadouts).toHaveLength(10);
    expect(result.current.error).toBeNull();
  });

  it('handles API errors', async () => {
    // Mock API error
    server.use(
      rest.get('/api/loadouts', (req, res, ctx) => {
        return res(ctx.status(500), ctx.json({ error: 'Server error' }));
      })
    );

    const { result } = renderHook(() => useLoadoutData(), {
      wrapper: createWrapper()
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toBeUndefined();
    expect(result.current.error).toBeDefined();
  });

  it('refetches data when called', async () => {
    const { result } = renderHook(() => useLoadoutData(), {
      wrapper: createWrapper()
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Trigger refetch
    result.current.refetch();

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
  });

  it('applies filters correctly', async () => {
    const { result } = renderHook(
      () => useLoadoutData({ status: 'delivered' }),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Check that filter was applied in the request
    expect(result.current.data?.loadouts.every(
      loadout => loadout.status === 'delivered'
    )).toBe(true);
  });
});
```

### Testing Hook State Management

```typescript
// src/hooks/__tests__/use-kpi-config.test.tsx
import { renderHook, act } from '@testing-library/react';
import { useKPIConfig } from '../use-kpi-config';

describe('useKPIConfig', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('initializes with empty config', () => {
    const { result } = renderHook(() => useKPIConfig());

    expect(result.current.kpis).toEqual([]);
    expect(result.current.loading).toBe(false);
  });

  it('adds new KPI configuration', () => {
    const { result } = renderHook(() => useKPIConfig());

    const newKPI = {
      id: 'test-kpi',
      title: 'Test KPI',
      dataSource: 'loadouts',
      calculation: { type: 'count', field: 'id' },
      displayFormat: { unit: '', decimals: 0 },
      color: '#ff0000',
      icon: 'TrendingUp',
      position: 0
    };

    act(() => {
      result.current.addKPI(newKPI);
    });

    expect(result.current.kpis).toHaveLength(1);
    expect(result.current.kpis[0]).toEqual(newKPI);
  });

  it('updates existing KPI configuration', () => {
    const { result } = renderHook(() => useKPIConfig());

    const kpi = {
      id: 'test-kpi',
      title: 'Test KPI',
      dataSource: 'loadouts',
      calculation: { type: 'count', field: 'id' },
      displayFormat: { unit: '', decimals: 0 },
      color: '#ff0000',
      icon: 'TrendingUp',
      position: 0
    };

    act(() => {
      result.current.addKPI(kpi);
    });

    act(() => {
      result.current.updateKPI('test-kpi', { title: 'Updated KPI' });
    });

    expect(result.current.kpis[0].title).toBe('Updated KPI');
  });

  it('removes KPI configuration', () => {
    const { result } = renderHook(() => useKPIConfig());

    const kpi = {
      id: 'test-kpi',
      title: 'Test KPI',
      dataSource: 'loadouts',
      calculation: { type: 'count', field: 'id' },
      displayFormat: { unit: '', decimals: 0 },
      color: '#ff0000',
      icon: 'TrendingUp',
      position: 0
    };

    act(() => {
      result.current.addKPI(kpi);
    });

    expect(result.current.kpis).toHaveLength(1);

    act(() => {
      result.current.removeKPI('test-kpi');
    });

    expect(result.current.kpis).toHaveLength(0);
  });

  it('persists configuration to localStorage', () => {
    const { result } = renderHook(() => useKPIConfig());

    const kpi = {
      id: 'test-kpi',
      title: 'Test KPI',
      dataSource: 'loadouts',
      calculation: { type: 'count', field: 'id' },
      displayFormat: { unit: '', decimals: 0 },
      color: '#ff0000',
      icon: 'TrendingUp',
      position: 0
    };

    act(() => {
      result.current.addKPI(kpi);
    });

    const stored = localStorage.getItem('kpi-config');
    expect(stored).toBeDefined();
    expect(JSON.parse(stored!)).toEqual([kpi]);
  });
});
```

## 🌐 API Testing

### Testing API Functions

```typescript
// src/lib/api/__tests__/loadouts.test.ts
import { fetchLoadouts, createLoadout } from '../loadouts';
import { server } from '../../test/mocks/server';

describe('Loadouts API', () => {
  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  describe('fetchLoadouts', () => {
    it('fetches loadouts successfully', async () => {
      const result = await fetchLoadouts({ page: 1, limit: 10 });

      expect(result.loadouts).toHaveLength(10);
      expect(result.pagination.current_page).toBe(1);
      expect(result.pagination.per_page).toBe(10);
    });

    it('applies query parameters correctly', async () => {
      const result = await fetchLoadouts({
        page: 2,
        limit: 5,
        status: 'delivered'
      });

      expect(result.pagination.current_page).toBe(2);
      expect(result.pagination.per_page).toBe(5);
      result.loadouts.forEach(loadout => {
        expect(loadout.status).toBe('delivered');
      });
    });

    it('handles API errors', async () => {
      server.use(
        rest.get('/api/loadouts', (req, res, ctx) => {
          return res(ctx.status(500), ctx.json({ error: 'Server error' }));
        })
      );

      await expect(fetchLoadouts({ page: 1, limit: 10 }))
        .rejects
        .toThrow('Server error');
    });
  });

  describe('createLoadout', () => {
    it('creates loadout successfully', async () => {
      const loadoutData = {
        customer_id: 'customer-1',
        estimated_delivery_at: new Date().toISOString(),
        items: [{ sku: 'SKU-001', quantity: 5 }]
      };

      const result = await createLoadout(loadoutData);

      expect(result.loadout.id).toBeDefined();
      expect(result.loadout.customer.id).toBe('customer-1');
      expect(result.loadout.items).toHaveLength(1);
    });

    it('validates required fields', async () => {
      const invalidData = {
        // Missing required fields
      };

      await expect(createLoadout(invalidData as any))
        .rejects
        .toThrow('Validation error');
    });
  });
});
```

### Mock Service Worker Setup

```typescript
// src/test/mocks/handlers.ts
import { rest } from 'msw';
import { generateMockLoadouts, generateMockInvoices } from '../data/mockData';

export const handlers = [
  // Loadouts endpoints
  rest.get('/api/loadouts', (req, res, ctx) => {
    const page = parseInt(req.url.searchParams.get('page') || '1');
    const limit = parseInt(req.url.searchParams.get('limit') || '10');
    const status = req.url.searchParams.get('status');

    let loadouts = generateMockLoadouts(50);

    if (status) {
      loadouts = loadouts.filter(l => l.status === status);
    }

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedLoadouts = loadouts.slice(startIndex, endIndex);

    return res(
      ctx.json({
        data: {
          loadouts: paginatedLoadouts,
          pagination: {
            current_page: page,
            per_page: limit,
            total: loadouts.length,
            total_pages: Math.ceil(loadouts.length / limit)
          }
        }
      })
    );
  }),

  rest.post('/api/loadouts', (req, res, ctx) => {
    const newLoadout = generateMockLoadouts(1)[0];
    return res(
      ctx.status(201),
      ctx.json({
        data: { loadout: newLoadout }
      })
    );
  }),

  // Error simulation
  rest.get('/api/loadouts/error', (req, res, ctx) => {
    return res(
      ctx.status(500),
      ctx.json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Internal server error'
        }
      })
    );
  })
];
```

```typescript
// src/test/mocks/server.ts
import { setupServer } from 'msw/node';
import { handlers } from './handlers';

export const server = setupServer(...handlers);
```

## 👁️ Visual Testing

### Storybook Integration

```typescript
// src/components/shared/KPICard.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';
import { DollarSign, TrendingUp, Users } from 'lucide-react';
import { KPICard } from './KPICard';

const meta: Meta<typeof KPICard> = {
  title: 'Components/KPICard',
  component: KPICard,
  parameters: {
    layout: 'centered',
    backgrounds: {
      values: [
        { name: 'light', value: '#ffffff' },
        { name: 'dark', value: '#1a1a2e' }
      ]
    }
  },
  argTypes: {
    color: {
      control: { type: 'select' },
      options: ['primary', 'success', 'warning', 'info', 'custom']
    },
    trend: {
      control: { type: 'select' },
      options: ['up', 'down', 'neutral']
    }
  }
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: 'Total Revenue',
    value: 150000,
    unit: '$',
    icon: DollarSign
  }
};

export const WithTrend: Story = {
  args: {
    title: 'Active Users',
    value: 1250,
    change: 12.5,
    trend: 'up',
    icon: Users,
    color: 'success'
  }
};

export const Loading: Story = {
  args: {
    title: 'Loading KPI',
    value: 0,
    icon: TrendingUp,
    loading: true
  }
};

export const Error: Story = {
  args: {
    title: 'Error KPI',
    value: 0,
    icon: TrendingUp,
    error: 'Failed to load data'
  }
};

export const CustomColor: Story = {
  args: {
    title: 'Custom Metric',
    value: 75,
    unit: '%',
    icon: TrendingUp,
    color: 'custom',
    customColor: '#ff6b6b'
  }
};
```

### Visual Regression Testing

```typescript
// src/test/visual.test.ts
import { test, expect } from '@playwright/test';

test.describe('Visual Regression Tests', () => {
  test('dashboard loads correctly', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');
    
    // Take screenshot
    await expect(page).toHaveScreenshot('dashboard-full.png');
  });

  test('KPI cards render correctly', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Wait for KPI cards to load
    await page.waitForSelector('[data-testid="kpi-card"]');
    
    // Screenshot specific component
    const kpiGrid = page.locator('[data-testid="kpi-grid"]');
    await expect(kpiGrid).toHaveScreenshot('kpi-grid.png');
  });

  test('theme switching works', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Light theme screenshot
    await expect(page).toHaveScreenshot('dashboard-light.png');
    
    // Switch to dark theme
    await page.click('[data-testid="theme-toggle"]');
    await page.waitForTimeout(500); // Wait for transition
    
    // Dark theme screenshot
    await expect(page).toHaveScreenshot('dashboard-dark.png');
  });
});
```

## ⚡ Performance Testing

### Performance Benchmarks

```typescript
// src/test/performance.test.ts
import { render } from '@testing-library/react';
import { performance } from 'perf_hooks';
import { LoadoutDashboard } from '../pages/dashboard/LoadoutDashboard';

describe('Performance Tests', () => {
  it('renders dashboard within performance budget', () => {
    const startTime = performance.now();
    
    render(<LoadoutDashboard />);
    
    const endTime = performance.now();
    const renderTime = endTime - startTime;
    
    // Should render within 100ms
    expect(renderTime).toBeLessThan(100);
  });

  it('handles large datasets efficiently', () => {
    const largeDataset = Array.from({ length: 1000 }, (_, i) => ({
      id: `item-${i}`,
      name: `Item ${i}`,
      value: Math.random() * 1000
    }));

    const startTime = performance.now();
    
    render(<DataTable data={largeDataset} />);
    
    const endTime = performance.now();
    const renderTime = endTime - startTime;
    
    // Should handle 1000 items within 200ms
    expect(renderTime).toBeLessThan(200);
  });
});
```

### Memory Leak Testing

```typescript
// src/test/memory.test.ts
describe('Memory Leak Tests', () => {
  it('cleans up event listeners on unmount', () => {
    const addEventListenerSpy = jest.spyOn(window, 'addEventListener');
    const removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');

    const { unmount } = render(<ComponentWithEventListeners />);

    expect(addEventListenerSpy).toHaveBeenCalled();

    unmount();

    expect(removeEventListenerSpy).toHaveBeenCalledTimes(
      addEventListenerSpy.mock.calls.length
    );
  });

  it('cancels pending requests on unmount', async () => {
    const abortSpy = jest.fn();
    jest.spyOn(window, 'AbortController').mockImplementation(() => ({
      abort: abortSpy,
      signal: {} as AbortSignal
    }));

    const { unmount } = render(<ComponentWithAPICall />);

    unmount();

    expect(abortSpy).toHaveBeenCalled();
  });
});
```

## 📊 Test Coverage

### Coverage Configuration

```typescript
// vitest.config.ts
export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.d.ts',
        '**/*.config.*',
        '**/index.ts'
      ],
      thresholds: {
        global: {
          branches: 80,
          functions: 80,
          lines: 80,
          statements: 80
        }
      }
    }
  }
});
```

### Coverage Reports

```bash
# Generate coverage report
npm run test -- --coverage

# View HTML coverage report
open coverage/index.html

# Coverage with specific threshold
npm run test -- --coverage --coverage.thresholds.lines=90
```

### Coverage Best Practices

1. **Aim for 80%+ coverage** on critical business logic
2. **Focus on branch coverage** for conditional logic
3. **Test error paths** and edge cases
4. **Exclude configuration files** and type definitions
5. **Monitor coverage trends** over time

## 🎯 Best Practices

### Test Organization

```typescript
describe('ComponentName', () => {
  // Test setup
  const defaultProps = {};
  
  const renderComponent = (props = {}) => {
    return render(<Component {...defaultProps} {...props} />);
  };

  describe('Rendering', () => {
    it('renders correctly with default props', () => {});
    it('renders with custom props', () => {});
  });

  describe('Interactions', () => {
    it('handles user interactions', () => {});
    it('calls event handlers', () => {});
  });

  describe('Edge Cases', () => {
    it('handles empty data', () => {});
    it('handles error states', () => {});
  });
});
```

### Async Testing

```typescript
// ✅ Good - Using waitFor
it('loads data asynchronously', async () => {
  render(<AsyncComponent />);
  
  await waitFor(() => {
    expect(screen.getByText('Loaded data')).toBeInTheDocument();
  });
});

// ✅ Good - Using findBy queries
it('displays loaded content', async () => {
  render(<AsyncComponent />);
  
  const content = await screen.findByText('Loaded data');
  expect(content).toBeInTheDocument();
});

// ❌ Avoid - Using act() unnecessarily
it('should not use act for testing library queries', async () => {
  render(<AsyncComponent />);
  
  // Don't do this - findBy already waits
  await act(async () => {
    await screen.findByText('Loaded data');
  });
});
```

### Mock Best Practices

```typescript
// ✅ Good - Mock at module level
jest.mock('../api/loadouts', () => ({
  fetchLoadouts: jest.fn()
}));

// ✅ Good - Type-safe mocks
const mockFetchLoadouts = fetchLoadouts as jest.MockedFunction<typeof fetchLoadouts>;

beforeEach(() => {
  mockFetchLoadouts.mockResolvedValue({
    loadouts: [],
    pagination: { current_page: 1, per_page: 10, total: 0, total_pages: 0 }
  });
});

// ❌ Avoid - Inline mocks in tests
it('should not mock inline', () => {
  (fetchLoadouts as jest.Mock).mockReturnValue(mockData);
  // Test implementation
});
```

### Accessibility Testing

```typescript
import { axe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

it('should not have accessibility violations', async () => {
  const { container } = render(<Component />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});

it('supports keyboard navigation', () => {
  render(<InteractiveComponent />);
  
  const button = screen.getByRole('button');
  button.focus();
  
  fireEvent.keyDown(button, { key: 'Enter' });
  expect(mockHandler).toHaveBeenCalled();
});
```

## 🔧 Troubleshooting

### Common Issues

#### Tests Timing Out
```typescript
// Increase timeout for slow tests
it('handles slow operation', async () => {
  // Test implementation
}, 10000); // 10 second timeout

// Or configure globally in vitest.config.ts
export default defineConfig({
  test: {
    testTimeout: 10000
  }
});
```

#### Mock Not Working
```typescript
// Ensure mock is hoisted
jest.mock('../module', () => ({
  namedExport: jest.fn()
}));

// Clear mocks between tests
beforeEach(() => {
  jest.clearAllMocks();
});

// Reset modules if needed
beforeEach(() => {
  jest.resetModules();
});
```

#### Async Test Failures
```typescript
// ✅ Good - Proper async handling
it('waits for async operation', async () => {
  render(<AsyncComponent />);
  
  await waitFor(() => {
    expect(screen.getByText('Success')).toBeInTheDocument();
  });
});

// ❌ Avoid - Not waiting for async operations
it('fails because not waiting', () => {
  render(<AsyncComponent />);
  
  // This will fail because component hasn't loaded yet
  expect(screen.getByText('Success')).toBeInTheDocument();
});
```

#### Memory Leaks in Tests
```typescript
// Clean up after each test
afterEach(() => {
  cleanup();
  jest.clearAllTimers();
  jest.useRealTimers();
});

// Clean up global state
beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});
```

### Debugging Tests

```bash
# Run tests with debugging
npm run test -- --inspect-brk

# Run specific test with verbose output
npm run test -- --reporter=verbose ComponentName.test.tsx

# Run tests with DOM debugging
DEBUG_PRINT_LIMIT=0 npm run test
```

### Test Environment Issues

```typescript
// src/test/setup.ts
import '@testing-library/jest-dom';

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock IntersectionObserver
global.IntersectionObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));
```

---

This testing guide provides comprehensive coverage of testing strategies and best practices for the Loadout Dashboard. For additional testing support, refer to the official documentation of the testing libraries or open an issue in the repository.