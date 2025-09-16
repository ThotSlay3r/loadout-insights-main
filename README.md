# Loadout Dashboard

A comprehensive React TypeScript dashboard for managing loadout operations, invoice tracking, and delivery analytics. Built with modern web technologies and featuring dual theme support, customizable KPIs, and responsive design.

## 🚀 Features

- **Real-time Analytics**: Monitor loadout status, delivery performance, and financial metrics
- **Custom KPIs**: Create and configure custom Key Performance Indicators
- **Dual Theme Support**: Light theme (white + #18c3b2) and dark theme (purple variants)
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Interactive Charts**: Built with Recharts for data visualization
- **Error Handling**: Comprehensive error boundaries and retry mechanisms
- **Testing**: Full test coverage with Vitest and React Testing Library

## 📋 Table of Contents

- [Quick Start](#quick-start)
- [Project Structure](#project-structure)
- [Architecture](#architecture)
- [Development Guide](#development-guide)
- [Theme System](#theme-system)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)

## 🏃‍♂️ Quick Start

### Prerequisites

- Node.js 18+ and npm (install with [nvm](https://github.com/nvm-sh/nvm#installing-and-updating))
- Git

### Installation

```bash
# Clone the repository
git clone <YOUR_GIT_URL>
cd <YOUR_PROJECT_NAME>

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:3600`

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run build:dev    # Build for development
npm run preview      # Preview production build
npm run test         # Run tests in watch mode
npm run test:run     # Run tests once
npm run test:ui      # Run tests with UI
npm run lint         # Run ESLint
```

## 📁 Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── dashboard/       # Dashboard-specific components
│   │   ├── CustomKPIBuilder.tsx      # KPI configuration interface
│   │   ├── DeliveryAnalytics.tsx     # Delivery performance charts
│   │   ├── InvoiceMetrics.tsx        # Invoice analytics
│   │   ├── LoadoutStatusChart.tsx    # Status breakdown visualization
│   │   ├── ThemeToggle.tsx           # Theme switching component
│   │   ├── TopSKUsTable.tsx          # Top performing SKUs table
│   │   └── __tests__/               # Component tests
│   ├── layout/          # Layout components
│   │   └── DashboardLayout.tsx       # Main dashboard layout
│   ├── shared/          # Shared utility components
│   │   ├── ErrorBoundary.tsx         # Error handling wrapper
│   │   ├── ErrorDisplay.tsx          # Error message display
│   │   ├── KPICard.tsx              # Enhanced KPI card component
│   │   ├── SkeletonLoaders.tsx       # Loading state components
│   │   └── __tests__/               # Shared component tests
│   └── ui/              # shadcn/ui components
├── hooks/               # Custom React hooks
│   ├── use-analytics-data.tsx        # Analytics data fetching
│   ├── use-dashboard-filters.tsx     # Dashboard filtering logic
│   ├── use-delivery-data.tsx         # Delivery data management
│   ├── use-error-handling.tsx        # Error handling utilities
│   ├── use-invoice-data.tsx          # Invoice data fetching
│   ├── use-kpi-config.tsx           # Custom KPI configuration
│   ├── use-loadout-data.tsx         # Loadout data management
│   ├── use-retry.tsx                # Retry mechanism for API calls
│   ├── use-theme.tsx                # Enhanced theme management
│   └── __tests__/                   # Hook tests
├── lib/                 # Utility libraries
│   ├── api/            # API service functions
│   │   ├── analytics.ts             # Analytics API calls
│   │   ├── base.ts                  # Base API configuration
│   │   ├── invoices.ts              # Invoice API calls
│   │   ├── loadouts.ts              # Loadout API calls
│   │   ├── mockApi.ts               # Mock API implementation
│   │   └── __tests__/               # API tests
│   ├── data/           # Mock data and fixtures
│   │   └── mockData.ts              # Sample data for development
│   ├── types/          # TypeScript type definitions
│   │   ├── analytics.ts             # Analytics data types
│   │   ├── invoice.ts               # Invoice type definitions
│   │   ├── kpi.ts                   # KPI configuration types
│   │   ├── loadout.ts               # Loadout type definitions
│   │   └── __tests__/               # Type validation tests
│   └── utils/          # Utility functions
│       ├── chart-utils.ts           # Chart configuration helpers
│       ├── delivery-calculations.ts  # Delivery metrics calculations
│       ├── financial-calculations.ts # Financial metrics calculations
│       ├── kpi-calculations.ts      # KPI calculation functions
│       ├── kpi-storage.ts           # KPI persistence utilities
│       ├── kpi-validation.ts        # KPI validation logic
│       ├── theme-utils.ts           # Theme utility functions
│       ├── validation.ts            # General validation utilities
│       └── __tests__/               # Utility tests
├── pages/              # Page components
│   ├── dashboard/      # Dashboard pages
│   │   ├── LoadoutDashboard.tsx     # Main dashboard page
│   │   ├── MainDashboard.tsx        # Alternative dashboard layout
│   │   └── __tests__/               # Page tests
│   └── demo/           # Demo and test pages
└── test/               # Test configuration
    └── setup.ts        # Test environment setup
```

### Directory Purpose

- **`components/`**: Reusable UI components organized by domain (dashboard, layout, shared, ui)
- **`hooks/`**: Custom React hooks for data fetching, state management, and utilities
- **`lib/`**: Core business logic, API services, types, and utility functions
- **`pages/`**: Top-level page components and routing
- **`test/`**: Test configuration and setup files

## 🏗️ Architecture

### Component Architecture

The application follows a modular component architecture with clear separation of concerns:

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

### State Management

- **Theme State**: Managed by `use-theme` hook with localStorage persistence
- **Data State**: Domain-specific hooks for loadouts, invoices, and analytics
- **KPI Configuration**: Custom hook for user-defined KPIs with localStorage
- **Filter State**: Centralized filtering logic for dashboard views

### Data Flow

1. **API Layer**: Handles all external data communication
2. **Custom Hooks**: Manage state and provide data to components
3. **Components**: Pure presentation components that receive data via props
4. **Error Boundaries**: Catch and handle errors gracefully

## 👨‍💻 Development Guide

### Adding New Pages

1. Create page component in `src/pages/`
2. Add route to router configuration
3. Create corresponding test file
4. Update navigation if needed

Example:
```typescript
// src/pages/NewPage.tsx
import React from 'react';

export const NewPage: React.FC = () => {
  return (
    <div>
      <h1>New Page</h1>
    </div>
  );
};
```

### Adding New Components

1. Create component in appropriate directory (`dashboard/`, `shared/`, etc.)
2. Export from `index.ts` if creating a new directory
3. Write comprehensive tests
4. Add to Storybook if applicable

Example component structure:
```typescript
// src/components/dashboard/NewComponent.tsx
import React from 'react';

interface NewComponentProps {
  title: string;
  data: any[];
}

export const NewComponent: React.FC<NewComponentProps> = ({ title, data }) => {
  return (
    <div>
      <h2>{title}</h2>
      {/* Component implementation */}
    </div>
  );
};
```

### Adding New KPIs

1. Define KPI type in `src/lib/types/kpi.ts`
2. Add calculation logic in `src/lib/utils/kpi-calculations.ts`
3. Update KPI builder component to support new type
4. Add validation rules in `src/lib/utils/kpi-validation.ts`

Example:
```typescript
// Add to KPICalculationType enum
export enum KPICalculationType {
  // ... existing types
  CUSTOM_METRIC = 'custom_metric'
}

// Add calculation function
export const calculateCustomMetric = (data: any[], config: KPIConfig): number => {
  // Implementation
  return result;
};
```

### Adding New Charts

1. Create chart component in `src/components/dashboard/`
2. Use Recharts library for consistency
3. Add responsive design considerations
4. Include empty state handling
5. Write comprehensive tests

Example:
```typescript
// src/components/dashboard/NewChart.tsx
import React from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis } from 'recharts';

interface NewChartProps {
  data: ChartData[];
  height?: number;
}

export const NewChart: React.FC<NewChartProps> = ({ data, height = 300 }) => {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data}>
        <XAxis dataKey="name" />
        <YAxis />
        <Line type="monotone" dataKey="value" stroke="#18c3b2" />
      </LineChart>
    </ResponsiveContainer>
  );
};
```

### Code Style Guidelines

- Use TypeScript for all new code
- Follow React functional component patterns
- Use custom hooks for stateful logic
- Implement proper error handling
- Write comprehensive tests
- Use semantic HTML and ARIA attributes
- Follow existing naming conventions

## 🎨 Theme System

### Theme Configuration

The application supports dual themes with CSS custom properties:

**Light Theme** (Default):
- Background: White (#ffffff)
- Primary: Teal (#18c3b2)
- Accent colors: Various teal shades

**Dark Theme**:
- Background: Dark purple (#1a1a2e)
- Primary: Light purple (#8b5cf6)
- Accent colors: Purple variants

### Customizing Colors

1. **CSS Custom Properties**: Modify values in `src/index.css`
```css
:root {
  --primary: 174 70% 44%; /* #18c3b2 */
  --background: 0 0% 100%; /* white */
}

.dark {
  --primary: 263 70% 70%; /* light purple */
  --background: 249 22% 12%; /* dark purple */
}
```

2. **Tailwind Configuration**: Update `tailwind.config.ts` for new color variants
```typescript
theme: {
  extend: {
    colors: {
      'custom-color': 'hsl(var(--custom-color))',
    }
  }
}
```

3. **Theme Hook**: Use `useTheme` hook to access current theme
```typescript
import { useTheme } from '@/hooks/use-theme';

const { theme, setTheme } = useTheme();
```

### Theme Transitions

All theme changes include smooth CSS transitions:
```css
* {
  transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease;
}
```

## 📡 API Documentation

### Mock API Structure

The application uses a mock API for development and testing:

#### Base Configuration
```typescript
// src/lib/api/base.ts
const API_BASE_URL = '/api';
const DEFAULT_TIMEOUT = 5000;
```

#### Loadout API
```typescript
// GET /api/loadouts
interface LoadoutResponse {
  loadouts: Loadout[];
  total: number;
  page: number;
  limit: number;
}

// GET /api/loadouts/:id
interface LoadoutDetailResponse {
  loadout: Loadout;
}
```

#### Invoice API
```typescript
// GET /api/invoices
interface InvoiceResponse {
  invoices: Invoice[];
  metrics: InvoiceMetrics;
}

// GET /api/invoices/metrics
interface InvoiceMetricsResponse {
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  overdueAmount: number;
}
```

#### Analytics API
```typescript
// GET /api/analytics/dashboard
interface DashboardAnalyticsResponse {
  kpis: KPIData[];
  statusBreakdown: StatusData[];
  topSKUs: SKUPerformance[];
  trends: TrendData[];
}
```

### Data Models

#### Core Types
```typescript
interface Loadout {
  id: string;
  loadoutNumber: string;
  status: 'created' | 'in-progress' | 'delivered' | 'cancelled';
  createdAt: Date;
  deliveredAt?: Date;
  customer: Customer;
  items: LoadoutItem[];
  invoice: Invoice;
}

interface Invoice {
  id: string;
  invoiceNumber: string;
  amount: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  createdAt: Date;
  dueDate: Date;
}

interface KPIData {
  id: string;
  title: string;
  value: number;
  unit?: string;
  change?: number;
  trend: 'up' | 'down' | 'neutral';
}
```

### Error Handling

API errors follow a consistent structure:
```typescript
interface APIError {
  code: string;
  message: string;
  details?: any;
  timestamp: Date;
}
```

Common error codes:
- `NETWORK_ERROR`: Connection issues
- `VALIDATION_ERROR`: Invalid request data
- `NOT_FOUND`: Resource not found
- `SERVER_ERROR`: Internal server error

## 🧪 Testing

### Testing Strategy

The project uses a comprehensive testing approach:

1. **Unit Tests**: Individual functions and components
2. **Integration Tests**: Component interactions and data flow
3. **Hook Tests**: Custom React hooks
4. **API Tests**: Mock API functionality

### Running Tests

```bash
# Run all tests
npm run test

# Run tests once (CI mode)
npm run test:run

# Run tests with UI
npm run test:ui

# Run specific test file
npm run test -- LoadoutDashboard.test.tsx

# Run tests with coverage
npm run test -- --coverage
```

### Test Structure

```typescript
// Component test example
import { render, screen } from '@testing-library/react';
import { KPICard } from '../KPICard';

describe('KPICard', () => {
  it('displays correct value and formatting', () => {
    render(
      <KPICard
        title="Total Revenue"
        value={150000}
        unit="$"
        icon={DollarSign}
      />
    );
    
    expect(screen.getByText('Total Revenue')).toBeInTheDocument();
    expect(screen.getByText('$150,000')).toBeInTheDocument();
  });
});
```

### Testing Utilities

Custom testing utilities are available in `src/test/`:
- **setup.ts**: Test environment configuration
- **Custom render functions**: With providers and context
- **Mock data generators**: For consistent test data

### Writing Tests

1. **Test file naming**: `ComponentName.test.tsx`
2. **Test organization**: Group related tests with `describe`
3. **Test naming**: Use descriptive names that explain the behavior
4. **Assertions**: Use specific matchers from `@testing-library/jest-dom`
5. **Mocking**: Mock external dependencies and API calls

Example test patterns:
```typescript
// Testing hooks
import { renderHook } from '@testing-library/react';
import { useLoadoutData } from '../use-loadout-data';

describe('useLoadoutData', () => {
  it('fetches data on mount', async () => {
    const { result } = renderHook(() => useLoadoutData());
    
    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });
  });
});

// Testing API functions
import { fetchLoadouts } from '../loadouts';

describe('loadouts API', () => {
  it('returns loadout data', async () => {
    const data = await fetchLoadouts();
    
    expect(data.loadouts).toHaveLength(10);
    expect(data.total).toBeGreaterThan(0);
  });
});
```

## 🚀 Deployment

### Build Process

```bash
# Production build
npm run build

# Development build (with source maps)
npm run build:dev

# Preview production build locally
npm run preview
```

### Environment Configuration

Create environment files for different stages:

```bash
# .env.local (local development)
VITE_API_BASE_URL=http://localhost:3001
VITE_ENABLE_MOCK_API=true

# .env.production (production)
VITE_API_BASE_URL=https://api.yourapp.com
VITE_ENABLE_MOCK_API=false
```

### Deployment Platforms

#### Vercel (Recommended)
1. Connect GitHub repository
2. Configure build settings:
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. Set environment variables
4. Deploy

#### Netlify
1. Connect repository
2. Build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
3. Configure redirects for SPA routing

#### Docker
```dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3600
CMD ["npm", "run", "preview"]
```

### Performance Optimization

- **Code Splitting**: Automatic with Vite
- **Tree Shaking**: Removes unused code
- **Asset Optimization**: Images and fonts optimized
- **Caching**: Browser caching for static assets

## 🔧 Troubleshooting

### Common Issues

#### Development Server Won't Start
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Check Node.js version (requires 18+)
node --version

# Try different port
npm run dev -- --port 3601
```

#### Build Failures
```bash
# Check TypeScript errors
npx tsc --noEmit

# Clear Vite cache
rm -rf node_modules/.vite

# Check for missing dependencies
npm audit
```

#### Test Failures
```bash
# Update test snapshots
npm run test -- --update-snapshots

# Clear test cache
npm run test -- --clearCache

# Run tests in isolation
npm run test -- --no-coverage --verbose
```

#### Theme Not Applying
1. Check CSS custom properties in `src/index.css`
2. Verify theme hook implementation
3. Ensure theme class is applied to document
4. Check for CSS specificity issues

#### API Connection Issues
1. Verify API base URL in environment variables
2. Check network connectivity
3. Review API error responses in browser dev tools
4. Ensure mock API is enabled for development

#### Performance Issues
1. Check bundle size with `npm run build`
2. Use React DevTools Profiler
3. Implement code splitting for large components
4. Optimize images and assets

### Debug Mode

Enable debug logging:
```typescript
// Add to .env.local
VITE_DEBUG=true

// Use in components
if (import.meta.env.VITE_DEBUG) {
  console.log('Debug info:', data);
}
```

### Browser Compatibility

Supported browsers:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

For older browser support, consider adding polyfills.

## 🤝 Contributing

### Development Workflow

1. **Fork the repository**
2. **Create feature branch**: `git checkout -b feature/new-feature`
3. **Make changes** following code style guidelines
4. **Write tests** for new functionality
5. **Run tests**: `npm run test`
6. **Run linting**: `npm run lint`
7. **Commit changes**: Use conventional commit format
8. **Push branch**: `git push origin feature/new-feature`
9. **Create Pull Request**

### Commit Convention

Use conventional commits:
```bash
feat: add new KPI widget
fix: resolve chart rendering issue
docs: update API documentation
test: add tests for loadout service
refactor: improve error handling
style: fix linting issues
```

### Code Review Guidelines

- **Functionality**: Does the code work as intended?
- **Tests**: Are there adequate tests with good coverage?
- **Performance**: Are there any performance implications?
- **Security**: Are there any security concerns?
- **Documentation**: Is the code well-documented?
- **Style**: Does it follow project conventions?

### Pull Request Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Tests pass locally
- [ ] New tests added for new functionality
- [ ] Manual testing completed

## Screenshots
(If applicable)

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No breaking changes (or documented)
```

### Issue Reporting

When reporting issues, include:
1. **Environment**: OS, browser, Node.js version
2. **Steps to reproduce**: Clear, numbered steps
3. **Expected behavior**: What should happen
4. **Actual behavior**: What actually happens
5. **Screenshots**: If applicable
6. **Console errors**: Any error messages

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- [shadcn/ui](https://ui.shadcn.com/) for the component library
- [Recharts](https://recharts.org/) for data visualization
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [Vite](https://vitejs.dev/) for build tooling
- [React Testing Library](https://testing-library.com/) for testing utilities

---

For more information or support, please open an issue or contact the development team.