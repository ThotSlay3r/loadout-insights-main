# API Documentation

This document provides comprehensive documentation for the Loadout Dashboard API, including mock services, data structures, and integration guidelines.

## 📋 Table of Contents

- [Overview](#overview)
- [Authentication](#authentication)
- [Base Configuration](#base-configuration)
- [Endpoints](#endpoints)
- [Data Models](#data-models)
- [Error Handling](#error-handling)
- [Mock API](#mock-api)
- [Integration Guide](#integration-guide)
- [Testing](#testing)

## 🌟 Overview

The Loadout Dashboard API provides access to loadout management, invoice tracking, and analytics data. The API follows REST principles and returns JSON responses.

### Base URL
- **Production**: `https://api.yourapp.com`
- **Staging**: `https://staging-api.yourapp.com`
- **Development**: `http://localhost:3001` (or mock API)

### API Version
Current version: `v1`

All endpoints are prefixed with `/api/v1/`

## 🔐 Authentication

### API Key Authentication
```http
Authorization: Bearer YOUR_API_KEY
```

### Request Headers
```http
Content-Type: application/json
Accept: application/json
Authorization: Bearer YOUR_API_KEY
```

### Error Responses
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Invalid or missing API key",
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
```

## ⚙️ Base Configuration

### API Client Configuration
```typescript
// src/lib/api/base.ts
export const API_CONFIG = {
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: parseInt(import.meta.env.VITE_API_TIMEOUT || '5000'),
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
};

export const apiClient = axios.create(API_CONFIG);
```

### Request/Response Interceptors
```typescript
// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('api_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('api_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

## 🛠️ Endpoints

### Loadouts API

#### Get All Loadouts
```http
GET /api/v1/loadouts
```

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 10, max: 100)
- `status` (string): Filter by status (`created`, `in-progress`, `delivered`, `cancelled`)
- `customer_id` (string): Filter by customer ID
- `date_from` (string): Filter from date (ISO 8601)
- `date_to` (string): Filter to date (ISO 8601)
- `sort` (string): Sort field (`created_at`, `delivered_at`, `amount`)
- `order` (string): Sort order (`asc`, `desc`)

**Response:**
```json
{
  "data": {
    "loadouts": [
      {
        "id": "loadout_123",
        "loadout_number": "LD-2024-001",
        "status": "delivered",
        "created_at": "2024-01-15T08:00:00Z",
        "delivered_at": "2024-01-15T14:30:00Z",
        "estimated_delivery_at": "2024-01-15T15:00:00Z",
        "customer": {
          "id": "customer_456",
          "name": "Acme Corp",
          "address": "123 Main St, City, State 12345"
        },
        "items": [
          {
            "id": "item_789",
            "sku": "SKU-001",
            "name": "Product A",
            "quantity": 10,
            "unit_price": 25.99,
            "total_price": 259.90
          }
        ],
        "invoice": {
          "id": "invoice_101",
          "invoice_number": "INV-2024-001",
          "amount": 259.90,
          "tax_amount": 20.79,
          "total_amount": 280.69,
          "status": "paid"
        },
        "delivery": {
          "driver": "John Doe",
          "vehicle": "Truck-001",
          "route": "Route-A",
          "delivery_notes": "Left at front door"
        }
      }
    ],
    "pagination": {
      "current_page": 1,
      "per_page": 10,
      "total": 150,
      "total_pages": 15
    }
  }
}
```

#### Get Loadout by ID
```http
GET /api/v1/loadouts/{id}
```

**Response:**
```json
{
  "data": {
    "loadout": {
      // Loadout object (same structure as above)
    }
  }
}
```

#### Create Loadout
```http
POST /api/v1/loadouts
```

**Request Body:**
```json
{
  "customer_id": "customer_456",
  "estimated_delivery_at": "2024-01-16T15:00:00Z",
  "items": [
    {
      "sku": "SKU-001",
      "quantity": 5
    }
  ],
  "delivery_notes": "Handle with care"
}
```

#### Update Loadout Status
```http
PATCH /api/v1/loadouts/{id}/status
```

**Request Body:**
```json
{
  "status": "in-progress",
  "notes": "Out for delivery"
}
```

### Invoices API

#### Get All Invoices
```http
GET /api/v1/invoices
```

**Query Parameters:**
- `page`, `limit`: Pagination
- `status`: Filter by status (`draft`, `sent`, `paid`, `overdue`, `cancelled`)
- `customer_id`: Filter by customer
- `date_from`, `date_to`: Date range filter
- `amount_min`, `amount_max`: Amount range filter

**Response:**
```json
{
  "data": {
    "invoices": [
      {
        "id": "invoice_101",
        "invoice_number": "INV-2024-001",
        "loadout_id": "loadout_123",
        "customer": {
          "id": "customer_456",
          "name": "Acme Corp"
        },
        "amount": 259.90,
        "tax_amount": 20.79,
        "total_amount": 280.69,
        "status": "paid",
        "created_at": "2024-01-15T08:00:00Z",
        "due_date": "2024-01-30T23:59:59Z",
        "paid_at": "2024-01-20T10:15:00Z",
        "payment_method": "credit_card",
        "items": [
          {
            "description": "Product A",
            "quantity": 10,
            "unit_price": 25.99,
            "total_price": 259.90
          }
        ]
      }
    ],
    "pagination": {
      "current_page": 1,
      "per_page": 10,
      "total": 75,
      "total_pages": 8
    }
  }
}
```

#### Get Invoice Metrics
```http
GET /api/v1/invoices/metrics
```

**Query Parameters:**
- `period`: Time period (`day`, `week`, `month`, `quarter`, `year`)
- `date_from`, `date_to`: Custom date range

**Response:**
```json
{
  "data": {
    "metrics": {
      "total_invoices": 150,
      "total_amount": 45000.00,
      "paid_amount": 38000.00,
      "pending_amount": 5000.00,
      "overdue_amount": 2000.00,
      "average_payment_time": 12.5,
      "payment_trends": [
        {
          "period": "2024-01",
          "amount": 15000.00,
          "count": 45
        }
      ]
    }
  }
}
```

### Analytics API

#### Get Dashboard Analytics
```http
GET /api/v1/analytics/dashboard
```

**Query Parameters:**
- `period`: Time period for analytics
- `date_from`, `date_to`: Custom date range

**Response:**
```json
{
  "data": {
    "kpis": [
      {
        "id": "total_loadouts",
        "title": "Total Loadouts",
        "value": 150,
        "unit": "",
        "change": 12.5,
        "trend": "up",
        "period_comparison": "vs last month"
      }
    ],
    "status_breakdown": [
      {
        "status": "delivered",
        "count": 120,
        "percentage": 80.0,
        "trend": 5.2
      }
    ],
    "top_skus": [
      {
        "sku": "SKU-001",
        "name": "Product A",
        "delivered_quantity": 500,
        "delivery_frequency": 45,
        "revenue": 12500.00,
        "trend": 8.3,
        "category": "Electronics"
      }
    ],
    "delivery_performance": {
      "on_time_rate": 85.5,
      "average_delivery_time": 4.2,
      "delivery_trends": [
        {
          "date": "2024-01-15",
          "on_time_count": 25,
          "late_count": 3,
          "on_time_rate": 89.3
        }
      ]
    }
  }
}
```

#### Get Custom KPI Data
```http
GET /api/v1/analytics/kpi/{kpi_id}
```

**Response:**
```json
{
  "data": {
    "kpi": {
      "id": "custom_kpi_123",
      "title": "Custom Revenue Metric",
      "value": 25000.00,
      "calculation_details": {
        "formula": "SUM(invoice.total_amount) WHERE status = 'paid'",
        "data_points": 45,
        "last_updated": "2024-01-15T10:00:00Z"
      }
    }
  }
}
```

## 📊 Data Models

### Core Models

#### Loadout
```typescript
interface Loadout {
  id: string;
  loadout_number: string;
  status: LoadoutStatus;
  created_at: Date;
  delivered_at?: Date;
  estimated_delivery_at: Date;
  customer: Customer;
  items: LoadoutItem[];
  invoice: Invoice;
  delivery: DeliveryInfo;
  route?: RouteInfo;
  salesperson?: Salesperson;
  notes?: string;
}

enum LoadoutStatus {
  CREATED = 'created',
  IN_PROGRESS = 'in-progress',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled'
}
```

#### Invoice
```typescript
interface Invoice {
  id: string;
  invoice_number: string;
  loadout_id: string;
  customer: Customer;
  amount: number;
  tax_amount: number;
  total_amount: number;
  status: InvoiceStatus;
  created_at: Date;
  due_date: Date;
  paid_at?: Date;
  payment_method?: PaymentMethod;
  items: InvoiceItem[];
  notes?: string;
}

enum InvoiceStatus {
  DRAFT = 'draft',
  SENT = 'sent',
  PAID = 'paid',
  OVERDUE = 'overdue',
  CANCELLED = 'cancelled'
}

enum PaymentMethod {
  CASH = 'cash',
  CREDIT_CARD = 'credit_card',
  BANK_TRANSFER = 'bank_transfer',
  CHECK = 'check'
}
```

#### Customer
```typescript
interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address: Address;
  created_at: Date;
  updated_at: Date;
}

interface Address {
  street: string;
  city: string;
  state: string;
  zip_code: string;
  country: string;
}
```

#### LoadoutItem
```typescript
interface LoadoutItem {
  id: string;
  sku: string;
  name: string;
  description?: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  category?: string;
  weight?: number;
  dimensions?: Dimensions;
}

interface Dimensions {
  length: number;
  width: number;
  height: number;
  unit: 'cm' | 'in';
}
```

#### DeliveryInfo
```typescript
interface DeliveryInfo {
  driver: string;
  vehicle: string;
  route: string;
  delivery_notes?: string;
  delivery_window?: DeliveryWindow;
  signature?: string;
  photos?: string[];
}

interface DeliveryWindow {
  start_time: Date;
  end_time: Date;
}
```

### Analytics Models

#### KPIData
```typescript
interface KPIData {
  id: string;
  title: string;
  value: number | string;
  unit?: string;
  change?: number;
  trend: 'up' | 'down' | 'neutral';
  period_comparison?: string;
  calculation_method?: string;
  last_updated: Date;
}
```

#### StatusBreakdown
```typescript
interface StatusBreakdown {
  status: LoadoutStatus;
  count: number;
  percentage: number;
  trend: number;
  previous_period_count?: number;
}
```

#### SKUPerformance
```typescript
interface SKUPerformance {
  sku: string;
  name: string;
  delivered_quantity: number;
  delivery_frequency: number;
  revenue: number;
  trend: number;
  category: string;
  last_delivered: Date;
}
```

## ❌ Error Handling

### Error Response Format
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {
      "field": "Additional error details"
    },
    "timestamp": "2024-01-15T10:30:00Z",
    "request_id": "req_123456789"
  }
}
```

### Common Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Request validation failed |
| `UNAUTHORIZED` | 401 | Authentication required |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Resource conflict |
| `RATE_LIMIT_EXCEEDED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Internal server error |
| `SERVICE_UNAVAILABLE` | 503 | Service temporarily unavailable |

### Error Handling in Client
```typescript
// src/lib/api/base.ts
export const handleApiError = (error: AxiosError): APIError => {
  if (error.response) {
    // Server responded with error status
    return {
      code: error.response.data?.error?.code || 'SERVER_ERROR',
      message: error.response.data?.error?.message || 'Server error occurred',
      details: error.response.data?.error?.details,
      timestamp: new Date()
    };
  } else if (error.request) {
    // Network error
    return {
      code: 'NETWORK_ERROR',
      message: 'Network connection failed',
      timestamp: new Date()
    };
  } else {
    // Request setup error
    return {
      code: 'REQUEST_ERROR',
      message: error.message,
      timestamp: new Date()
    };
  }
};
```

## 🎭 Mock API

### Mock API Implementation

The application includes a comprehensive mock API for development and testing:

```typescript
// src/lib/api/mockApi.ts
export class MockAPI {
  private loadouts: Loadout[] = [];
  private invoices: Invoice[] = [];
  
  constructor() {
    this.initializeMockData();
  }
  
  async getLoadouts(params: LoadoutQueryParams): Promise<LoadoutResponse> {
    // Simulate API delay
    await this.delay(500);
    
    // Apply filters and pagination
    let filteredLoadouts = this.loadouts;
    
    if (params.status) {
      filteredLoadouts = filteredLoadouts.filter(l => l.status === params.status);
    }
    
    if (params.customer_id) {
      filteredLoadouts = filteredLoadouts.filter(l => l.customer.id === params.customer_id);
    }
    
    // Pagination
    const startIndex = (params.page - 1) * params.limit;
    const endIndex = startIndex + params.limit;
    const paginatedLoadouts = filteredLoadouts.slice(startIndex, endIndex);
    
    return {
      loadouts: paginatedLoadouts,
      pagination: {
        current_page: params.page,
        per_page: params.limit,
        total: filteredLoadouts.length,
        total_pages: Math.ceil(filteredLoadouts.length / params.limit)
      }
    };
  }
  
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
```

### Mock Data Generation

```typescript
// src/lib/data/mockData.ts
export const generateMockLoadouts = (count: number): Loadout[] => {
  return Array.from({ length: count }, (_, index) => ({
    id: `loadout_${index + 1}`,
    loadout_number: `LD-2024-${String(index + 1).padStart(3, '0')}`,
    status: faker.helpers.arrayElement(['created', 'in-progress', 'delivered', 'cancelled']),
    created_at: faker.date.recent({ days: 30 }),
    delivered_at: faker.date.recent({ days: 7 }),
    estimated_delivery_at: faker.date.soon({ days: 1 }),
    customer: generateMockCustomer(),
    items: generateMockItems(faker.number.int({ min: 1, max: 5 })),
    invoice: generateMockInvoice(),
    delivery: generateMockDeliveryInfo()
  }));
};
```

### Enabling Mock API

```typescript
// src/lib/api/index.ts
const USE_MOCK_API = import.meta.env.VITE_ENABLE_MOCK_API === 'true';

export const apiService = USE_MOCK_API 
  ? new MockAPIService()
  : new RealAPIService();
```

## 🔗 Integration Guide

### Setting Up Real Backend Integration

1. **Update Environment Variables**
   ```bash
   VITE_API_BASE_URL=https://your-backend-api.com
   VITE_ENABLE_MOCK_API=false
   ```

2. **Configure Authentication**
   ```typescript
   // src/lib/auth.ts
   export const getAuthToken = (): string | null => {
     return localStorage.getItem('auth_token');
   };
   
   export const setAuthToken = (token: string): void => {
     localStorage.setItem('auth_token', token);
   };
   ```

3. **Update API Service**
   ```typescript
   // src/lib/api/loadouts.ts
   export const fetchLoadouts = async (params: LoadoutQueryParams): Promise<LoadoutResponse> => {
     const response = await apiClient.get('/loadouts', { params });
     return response.data;
   };
   ```

4. **Handle Data Transformation**
   ```typescript
   // src/lib/utils/data-transform.ts
   export const transformLoadoutResponse = (apiData: any): Loadout => {
     return {
       id: apiData.id,
       loadout_number: apiData.loadout_number,
       status: apiData.status,
       created_at: new Date(apiData.created_at),
       // ... transform other fields
     };
   };
   ```

### API Client Configuration

```typescript
// src/lib/api/client.ts
import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor for authentication
apiClient.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const apiError = handleApiError(error);
    
    // Log error for monitoring
    console.error('API Error:', apiError);
    
    // Handle specific error cases
    if (apiError.code === 'UNAUTHORIZED') {
      // Redirect to login
      window.location.href = '/login';
    }
    
    return Promise.reject(apiError);
  }
);

export default apiClient;
```

## 🧪 Testing

### API Testing with Mock Service

```typescript
// src/lib/api/__tests__/loadouts.test.ts
import { MockAPI } from '../mockApi';
import { LoadoutStatus } from '../../types/loadout';

describe('Loadouts API', () => {
  let mockApi: MockAPI;
  
  beforeEach(() => {
    mockApi = new MockAPI();
  });
  
  describe('getLoadouts', () => {
    it('returns paginated loadouts', async () => {
      const response = await mockApi.getLoadouts({
        page: 1,
        limit: 10
      });
      
      expect(response.loadouts).toHaveLength(10);
      expect(response.pagination.current_page).toBe(1);
      expect(response.pagination.per_page).toBe(10);
    });
    
    it('filters loadouts by status', async () => {
      const response = await mockApi.getLoadouts({
        page: 1,
        limit: 10,
        status: LoadoutStatus.DELIVERED
      });
      
      response.loadouts.forEach(loadout => {
        expect(loadout.status).toBe(LoadoutStatus.DELIVERED);
      });
    });
  });
});
```

### Integration Testing

```typescript
// src/hooks/__tests__/use-loadout-data.test.tsx
import { renderHook, waitFor } from '@testing-library/react';
import { useLoadoutData } from '../use-loadout-data';

describe('useLoadoutData', () => {
  it('fetches loadout data successfully', async () => {
    const { result } = renderHook(() => useLoadoutData());
    
    expect(result.current.loading).toBe(true);
    
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.data).toBeDefined();
      expect(result.current.error).toBeNull();
    });
  });
  
  it('handles API errors gracefully', async () => {
    // Mock API error
    jest.spyOn(console, 'error').mockImplementation(() => {});
    
    const { result } = renderHook(() => useLoadoutData());
    
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBeDefined();
    });
  });
});
```

---

For additional API support or questions, please refer to the main documentation or open an issue in the repository.