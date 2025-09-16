# Design Document

## Overview

The Loadout Dashboard is a comprehensive React TypeScript application that provides business stakeholders with real-time insights into loadout operations, invoice management, and delivery analytics. The dashboard features a modern, responsive design with dual theme support and customizable KPI widgets to meet diverse business needs.

The application leverages the existing UI component library (shadcn/ui) and extends it with specialized components for data visualization and KPI management. The design emphasizes usability, performance, and visual appeal while maintaining consistency with established design patterns.

## Architecture

### Component Architecture

```
src/
├── components/
│   ├── dashboard/
│   │   ├── KPIGrid.tsx              # Grid layout for KPI cards
│   │   ├── CustomKPIBuilder.tsx     # Interface for creating custom KPIs
│   │   ├── LoadoutStatusChart.tsx   # Status breakdown visualization
│   │   ├── TopSKUsTable.tsx         # Top performing SKUs display
│   │   ├── InvoiceMetrics.tsx       # Invoice-related analytics
│   │   ├── DeliveryAnalytics.tsx    # Delivery performance charts
│   │   └── ThemeToggle.tsx          # Theme switching component
│   ├── shared/
│   │   ├── KPICard.tsx              # Enhanced KPI card component
│   │   ├── ChartContainer.tsx       # Wrapper for chart components
│   │   ├── DataTable.tsx            # Reusable data table
│   │   └── EmptyState.tsx           # Empty state component
│   └── ui/ (existing shadcn components)
├── hooks/
│   ├── use-theme.tsx                # Enhanced theme management
│   ├── use-loadout-data.tsx         # Loadout data fetching
│   ├── use-kpi-config.tsx           # Custom KPI configuration
│   └── use-dashboard-filters.tsx    # Dashboard filtering logic
├── lib/
│   ├── api/
│   │   ├── loadouts.ts              # Loadout API calls
│   │   ├── invoices.ts              # Invoice API calls
│   │   └── analytics.ts             # Analytics API calls
│   ├── types/
│   │   ├── loadout.ts               # Loadout type definitions
│   │   ├── invoice.ts               # Invoice type definitions
│   │   ├── kpi.ts                   # KPI configuration types
│   │   └── analytics.ts             # Analytics data types
│   └── utils/
│       ├── chart-utils.ts           # Chart configuration helpers
│       ├── kpi-calculations.ts      # KPI calculation functions
│       └── theme-utils.ts           # Theme utility functions
└── pages/
    └── dashboard/
        └── LoadoutDashboard.tsx     # Main dashboard page
```

### State Management

The application uses React's built-in state management with custom hooks for:
- **Theme State**: Managed by enhanced `use-theme` hook with persistence
- **Data State**: Individual hooks for different data domains (loadouts, invoices, analytics)
- **KPI Configuration**: Custom hook for managing user-defined KPIs
- **Filter State**: Centralized filtering logic for dashboard views

### Data Flow

```mermaid
graph TD
    A[LoadoutDashboard] --> B[KPIGrid]
    A --> C[LoadoutStatusChart]
    A --> D[TopSKUsTable]
    A --> E[InvoiceMetrics]
    A --> F[DeliveryAnalytics]
    
    B --> G[KPICard Components]
    B --> H[CustomKPIBuilder]
    
    I[API Layer] --> J[Data Hooks]
    J --> A
    
    K[Theme Hook] --> L[All Components]
    M[KPI Config Hook] --> B
    N[Filter Hook] --> A
```

## Components and Interfaces

### Enhanced KPICard Component

```typescript
interface KPICardProps {
  id?: string;
  title: string;
  value: number | string;
  unit?: string;
  change?: number;
  trend?: "up" | "down" | "neutral";
  icon: LucideIcon;
  color?: "primary" | "success" | "warning" | "info" | "custom";
  customColor?: string;
  onClick?: () => void;
  isCustom?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  loading?: boolean;
  error?: string;
}
```

### Custom KPI Configuration

```typescript
interface CustomKPIConfig {
  id: string;
  title: string;
  dataSource: string;
  calculation: KPICalculation;
  displayFormat: DisplayFormat;
  color: string;
  icon: string;
  position: number;
  filters?: FilterConfig[];
  refreshInterval?: number;
}

interface KPICalculation {
  type: 'sum' | 'average' | 'count' | 'percentage' | 'custom';
  field: string;
  customFormula?: string;
  aggregationPeriod?: 'day' | 'week' | 'month' | 'quarter' | 'year';
}
```

### Loadout Status Chart

```typescript
interface LoadoutStatusData {
  status: 'created' | 'in-progress' | 'delivered' | 'cancelled';
  count: number;
  percentage: number;
  trend: number;
}

interface LoadoutStatusChartProps {
  data: LoadoutStatusData[];
  chartType: 'donut' | 'bar' | 'line';
  showTrends: boolean;
  timeRange: TimeRange;
}
```

### Top SKUs Component

```typescript
interface SKUPerformance {
  sku: string;
  name: string;
  deliveredQuantity: number;
  deliveryFrequency: number;
  revenue: number;
  trend: number;
  category: string;
}

interface TopSKUsTableProps {
  data: SKUPerformance[];
  sortBy: 'quantity' | 'frequency' | 'revenue';
  limit: number;
  showTrends: boolean;
}
```

### Invoice Metrics Component

```typescript
interface InvoiceMetrics {
  totalInvoices: number;
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  overdueAmount: number;
  averagePaymentTime: number;
  paymentTrends: PaymentTrend[];
}

interface PaymentTrend {
  period: string;
  amount: number;
  count: number;
}
```

## Data Models

### Core Loadout Model

```typescript
interface Loadout {
  id: string;
  loadoutNumber: string;
  status: LoadoutStatus;
  createdAt: Date;
  deliveredAt?: Date;
  estimatedDeliveryAt: Date;
  customer: Customer;
  items: LoadoutItem[];
  invoice: Invoice;
  delivery: DeliveryInfo;
  route?: RouteInfo;
  salesperson: Salesperson;
}

enum LoadoutStatus {
  CREATED = 'created',
  IN_PROGRESS = 'in-progress',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled'
}
```

### Invoice Model

```typescript
interface Invoice {
  id: string;
  invoiceNumber: string;
  loadoutId: string;
  amount: number;
  taxAmount: number;
  totalAmount: number;
  status: InvoiceStatus;
  createdAt: Date;
  dueDate: Date;
  paidAt?: Date;
  paymentMethod?: string;
  items: InvoiceItem[];
}

enum InvoiceStatus {
  DRAFT = 'draft',
  SENT = 'sent',
  PAID = 'paid',
  OVERDUE = 'overdue',
  CANCELLED = 'cancelled'
}
```

### Analytics Aggregation Models

```typescript
interface DashboardMetrics {
  totalLoadouts: number;
  deliveredLoadouts: number;
  inProgressLoadouts: number;
  totalRevenue: number;
  averageDeliveryTime: number;
  onTimeDeliveryRate: number;
  topSKUs: SKUPerformance[];
  statusBreakdown: LoadoutStatusData[];
  revenueByPeriod: RevenueData[];
  deliveryPerformance: DeliveryMetrics[];
}
```

## Error Handling

### Error Boundary Implementation

```typescript
interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

class DashboardErrorBoundary extends Component<PropsWithChildren, ErrorBoundaryState> {
  // Catches JavaScript errors anywhere in the child component tree
  // Displays fallback UI for dashboard components
  // Logs errors for monitoring and debugging
}
```

### API Error Handling

```typescript
interface APIError {
  code: string;
  message: string;
  details?: any;
  timestamp: Date;
}

// Error handling strategy:
// 1. Network errors: Show retry mechanism
// 2. Authentication errors: Redirect to login
// 3. Data errors: Show empty states with explanations
// 4. Validation errors: Show inline error messages
```

### Loading States

```typescript
interface LoadingState {
  isLoading: boolean;
  error?: APIError;
  lastUpdated?: Date;
}

// Loading state patterns:
// 1. Skeleton loaders for KPI cards
// 2. Shimmer effects for charts
// 3. Progressive loading for large datasets
// 4. Optimistic updates for user interactions
```

## Testing Strategy

### Unit Testing

```typescript
// Component Testing with React Testing Library
describe('KPICard', () => {
  it('displays correct value and formatting', () => {});
  it('handles loading states appropriately', () => {});
  it('shows error states when data fails to load', () => {});
  it('triggers onClick events correctly', () => {});
});

// Hook Testing
describe('useLoadoutData', () => {
  it('fetches data on mount', () => {});
  it('handles API errors gracefully', () => {});
  it('updates data when filters change', () => {});
});
```

### Integration Testing

```typescript
// Dashboard Integration Tests
describe('LoadoutDashboard Integration', () => {
  it('loads all components with mock data', () => {});
  it('handles theme switching across components', () => {});
  it('maintains filter state across component interactions', () => {});
  it('updates KPIs when custom configurations change', () => {});
});
```

### Visual Testing

```typescript
// Storybook Stories for Visual Testing
export default {
  title: 'Dashboard/KPICard',
  component: KPICard,
  parameters: {
    backgrounds: {
      values: [
        { name: 'light', value: '#ffffff' },
        { name: 'dark', value: '#1a1a2e' }
      ]
    }
  }
};

// Visual regression testing with Chromatic
// Accessibility testing with axe-core
// Cross-browser testing scenarios
```

### Performance Testing

```typescript
// Performance benchmarks:
// 1. Initial load time < 2 seconds
// 2. Theme switching < 200ms
// 3. KPI updates < 500ms
// 4. Chart rendering < 1 second
// 5. Memory usage monitoring for data-heavy components
```

## Theme Implementation

### CSS Custom Properties

```css
/* Light Theme - White + #18c3b2 */
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --primary: 174 70% 44%; /* #18c3b2 */
  --primary-foreground: 0 0% 100%;
  --secondary: 210 40% 98%;
  --accent: 174 70% 44%;
  --success: 142 76% 36%;
  --warning: 38 92% 50%;
  --info: 221 83% 53%;
}

/* Dark Theme - Light and Dark Purple (Kiro-inspired) */
.dark {
  --background: 249 22% 12%; /* Dark purple base */
  --foreground: 0 0% 95%;
  --primary: 263 70% 70%; /* Light purple */
  --primary-foreground: 249 22% 12%;
  --secondary: 249 15% 18%;
  --accent: 263 70% 70%;
  --success: 142 76% 36%;
  --warning: 38 92% 50%;
  --info: 263 50% 60%;
}
```

### Theme Transition Animations

```css
* {
  transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease;
}

.theme-transition {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
```

## Responsive Design

### Breakpoint Strategy

```typescript
const breakpoints = {
  sm: '640px',   // Mobile landscape
  md: '768px',   // Tablet portrait
  lg: '1024px',  // Tablet landscape / Small desktop
  xl: '1280px',  // Desktop
  '2xl': '1536px' // Large desktop
};

// Grid layouts:
// Mobile: 1 column KPIs, stacked charts
// Tablet: 2 column KPIs, side-by-side charts
// Desktop: 3-4 column KPIs, dashboard grid layout
```

### Mobile Optimizations

```typescript
// Touch-friendly interactions
// Swipe gestures for chart navigation
// Collapsible sections for better space utilization
// Optimized chart rendering for smaller screens
// Progressive disclosure of detailed information
```

## Performance Optimizations

### Code Splitting

```typescript
// Lazy loading for dashboard sections
const LoadoutAnalytics = lazy(() => import('./components/LoadoutAnalytics'));
const CustomKPIBuilder = lazy(() => import('./components/CustomKPIBuilder'));

// Route-based code splitting
// Component-based code splitting for heavy charts
```

### Data Optimization

```typescript
// Virtualization for large datasets
// Pagination for SKU tables
// Debounced search and filtering
// Memoization of expensive calculations
// Efficient chart data transformation
```

### Caching Strategy

```typescript
// React Query for API caching
// LocalStorage for user preferences
// SessionStorage for temporary filters
// Service Worker for offline capabilities
```