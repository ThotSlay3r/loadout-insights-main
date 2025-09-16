import { 
  Loadout, 
  LoadoutStatus, 
  Invoice, 
  InvoiceStatus, 
  DashboardMetrics,
  LoadoutStatusData,
  SKUPerformance,
  DeliveryMetrics,
  RevenueData,
  Customer,
  Salesperson,
  LoadoutItem,
  InvoiceItem
} from '../types';

// Mock customers
export const mockCustomers: Customer[] = [
  {
    id: 'cust-1',
    name: 'Acme Corporation',
    email: 'orders@acme.com',
    phone: '+1-555-0123',
    address: '123 Business Ave, New York, NY 10001'
  },
  {
    id: 'cust-2',
    name: 'Global Tech Solutions',
    email: 'procurement@globaltech.com',
    phone: '+1-555-0456',
    address: '456 Tech Blvd, San Francisco, CA 94105'
  },
  {
    id: 'cust-3',
    name: 'Metro Manufacturing',
    email: 'supplies@metro.com',
    address: '789 Industrial Way, Chicago, IL 60601'
  }
];

// Mock salespersons
export const mockSalespersons: Salesperson[] = [
  {
    id: 'sales-1',
    name: 'John Smith',
    email: 'john.smith@company.com',
    territory: 'Northeast'
  },
  {
    id: 'sales-2',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@company.com',
    territory: 'West Coast'
  },
  {
    id: 'sales-3',
    name: 'Mike Davis',
    email: 'mike.davis@company.com',
    territory: 'Midwest'
  }
];

// Mock loadout items
export const mockLoadoutItems: LoadoutItem[] = [
  {
    id: 'item-1',
    sku: 'WDG-001',
    name: 'Premium Widget Pro',
    quantity: 50,
    unitPrice: 24.99,
    totalPrice: 1249.50,
    category: 'Electronics'
  },
  {
    id: 'item-2',
    sku: 'GAD-205',
    name: 'Smart Gadget Deluxe',
    quantity: 25,
    unitPrice: 89.99,
    totalPrice: 2249.75,
    category: 'Electronics'
  },
  {
    id: 'item-3',
    sku: 'TOL-150',
    name: 'Professional Tool Set',
    quantity: 10,
    unitPrice: 149.99,
    totalPrice: 1499.90,
    category: 'Tools'
  },
  {
    id: 'item-4',
    sku: 'SUP-300',
    name: 'Office Supplies Bundle',
    quantity: 100,
    unitPrice: 12.50,
    totalPrice: 1250.00,
    category: 'Office'
  }
];

// Mock loadouts
export const mockLoadouts: Loadout[] = [
  {
    id: 'loadout-1',
    loadoutNumber: 'LO-2024-001',
    status: LoadoutStatus.DELIVERED,
    createdAt: new Date('2024-01-15T09:00:00Z'),
    deliveredAt: new Date('2024-01-16T14:30:00Z'),
    estimatedDeliveryAt: new Date('2024-01-16T15:00:00Z'),
    customer: mockCustomers[0],
    items: [mockLoadoutItems[0], mockLoadoutItems[1]],
    invoiceId: 'inv-1',
    delivery: {
      id: 'del-1',
      address: '123 Business Ave, New York, NY 10001',
      scheduledAt: new Date('2024-01-16T15:00:00Z'),
      deliveredAt: new Date('2024-01-16T14:30:00Z'),
      driverName: 'Tom Wilson',
      signature: 'J.Doe'
    },
    salesperson: mockSalespersons[0]
  },
  {
    id: 'loadout-2',
    loadoutNumber: 'LO-2024-002',
    status: LoadoutStatus.IN_PROGRESS,
    createdAt: new Date('2024-01-16T10:30:00Z'),
    estimatedDeliveryAt: new Date('2024-01-17T16:00:00Z'),
    customer: mockCustomers[1],
    items: [mockLoadoutItems[2]],
    invoiceId: 'inv-2',
    delivery: {
      id: 'del-2',
      address: '456 Tech Blvd, San Francisco, CA 94105',
      scheduledAt: new Date('2024-01-17T16:00:00Z'),
      driverName: 'Lisa Chen'
    },
    route: {
      id: 'route-1',
      name: 'West Coast Route A',
      estimatedDuration: 480,
      distance: 350,
      waypoints: ['Warehouse', 'Distribution Center', 'Customer Location']
    },
    salesperson: mockSalespersons[1]
  },
  {
    id: 'loadout-3',
    loadoutNumber: 'LO-2024-003',
    status: LoadoutStatus.CREATED,
    createdAt: new Date('2024-01-16T14:15:00Z'),
    estimatedDeliveryAt: new Date('2024-01-18T10:00:00Z'),
    customer: mockCustomers[2],
    items: [mockLoadoutItems[3]],
    invoiceId: 'inv-3',
    delivery: {
      id: 'del-3',
      address: '789 Industrial Way, Chicago, IL 60601',
      scheduledAt: new Date('2024-01-18T10:00:00Z')
    },
    salesperson: mockSalespersons[2]
  }
];

// Mock invoice items
export const mockInvoiceItems: InvoiceItem[] = [
  {
    id: 'inv-item-1',
    sku: 'WDG-001',
    name: 'Premium Widget Pro',
    quantity: 50,
    unitPrice: 24.99,
    totalPrice: 1249.50,
    taxRate: 0.08,
    taxAmount: 99.96
  },
  {
    id: 'inv-item-2',
    sku: 'GAD-205',
    name: 'Smart Gadget Deluxe',
    quantity: 25,
    unitPrice: 89.99,
    totalPrice: 2249.75,
    taxRate: 0.08,
    taxAmount: 179.98
  }
];

// Mock invoices
export const mockInvoices: Invoice[] = [
  {
    id: 'inv-1',
    invoiceNumber: 'INV-2024-001',
    loadoutId: 'loadout-1',
    amount: 3499.25,
    taxAmount: 279.94,
    totalAmount: 3779.19,
    status: InvoiceStatus.PAID,
    createdAt: new Date('2024-01-15T09:30:00Z'),
    dueDate: new Date('2024-02-14T23:59:59Z'),
    paidAt: new Date('2024-01-20T11:45:00Z'),
    paymentMethod: 'credit_card',
    items: mockInvoiceItems
  },
  {
    id: 'inv-2',
    invoiceNumber: 'INV-2024-002',
    loadoutId: 'loadout-2',
    amount: 1499.90,
    taxAmount: 119.99,
    totalAmount: 1619.89,
    status: InvoiceStatus.SENT,
    createdAt: new Date('2024-01-16T11:00:00Z'),
    dueDate: new Date('2024-02-15T23:59:59Z'),
    items: [{
      id: 'inv-item-3',
      sku: 'TOL-150',
      name: 'Professional Tool Set',
      quantity: 10,
      unitPrice: 149.99,
      totalPrice: 1499.90,
      taxRate: 0.08,
      taxAmount: 119.99
    }]
  },
  {
    id: 'inv-3',
    invoiceNumber: 'INV-2024-003',
    loadoutId: 'loadout-3',
    amount: 1250.00,
    taxAmount: 100.00,
    totalAmount: 1350.00,
    status: InvoiceStatus.DRAFT,
    createdAt: new Date('2024-01-16T14:30:00Z'),
    dueDate: new Date('2024-02-16T23:59:59Z'),
    items: [{
      id: 'inv-item-4',
      sku: 'SUP-300',
      name: 'Office Supplies Bundle',
      quantity: 100,
      unitPrice: 12.50,
      totalPrice: 1250.00,
      taxRate: 0.08,
      taxAmount: 100.00
    }]
  }
];

// Mock dashboard metrics
export const mockDashboardMetrics: DashboardMetrics = {
  totalLoadouts: 156,
  deliveredLoadouts: 142,
  inProgressLoadouts: 12,
  totalRevenue: 487650.00,
  averageDeliveryTime: 1.8,
  onTimeDeliveryRate: 94.2,
  topSKUs: [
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
    }
  ],
  statusBreakdown: [
    {
      status: LoadoutStatus.DELIVERED,
      count: 142,
      percentage: 91.0,
      trend: 5.2
    },
    {
      status: LoadoutStatus.IN_PROGRESS,
      count: 12,
      percentage: 7.7,
      trend: -1.8
    },
    {
      status: LoadoutStatus.CREATED,
      count: 2,
      percentage: 1.3,
      trend: -3.4
    }
  ],
  revenueByPeriod: [
    {
      period: '2024-01-01',
      revenue: 125000.00,
      loadoutCount: 38,
      averageOrderValue: 3289.47
    },
    {
      period: '2024-01-08',
      revenue: 142500.00,
      loadoutCount: 42,
      averageOrderValue: 3392.86
    },
    {
      period: '2024-01-15',
      revenue: 220150.00,
      loadoutCount: 76,
      averageOrderValue: 2896.71
    }
  ],
  deliveryPerformance: [
    {
      totalDeliveries: 142,
      onTimeDeliveries: 134,
      lateDeliveries: 8,
      onTimeRate: 94.4,
      averageDeliveryTime: 1.8,
      deliveryTrends: [
        {
          period: '2024-01-01',
          onTimeCount: 35,
          lateCount: 3,
          averageTime: 2.1
        },
        {
          period: '2024-01-08',
          onTimeCount: 40,
          lateCount: 2,
          averageTime: 1.9
        },
        {
          period: '2024-01-15',
          onTimeCount: 59,
          lateCount: 3,
          averageTime: 1.6
        }
      ]
    }
  ]
};