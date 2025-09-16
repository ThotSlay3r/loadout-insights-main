import { describe, it, expect } from 'vitest';
import {
  calculateDeliveryMetrics,
  calculateDeliveryTrends,
  calculateOnTimeRate,
  calculateAverageDeliveryTime,
  analyzeDeliveryPerformance,
  formatDeliveryTime,
  getDeliveryStatusColor,
} from '../delivery-calculations';
import { Loadout, LoadoutStatus } from '@/lib/types';

const mockLoadouts: Loadout[] = [
  {
    id: 'loadout-1',
    loadoutNumber: 'LO-001',
    status: LoadoutStatus.DELIVERED,
    createdAt: new Date('2024-01-01T09:00:00Z'),
    deliveredAt: new Date('2024-01-02T14:00:00Z'), // On time (1.2 days)
    estimatedDeliveryAt: new Date('2024-01-02T15:00:00Z'),
    customer: {
      id: 'cust-1',
      name: 'Customer 1',
      email: 'customer1@example.com',
      address: '123 Main St',
    },
    items: [],
    invoiceId: 'inv-1',
    delivery: {
      id: 'del-1',
      address: '123 Main St',
      scheduledAt: new Date('2024-01-02T15:00:00Z'),
      deliveredAt: new Date('2024-01-02T14:00:00Z'),
    },
    salesperson: {
      id: 'sales-1',
      name: 'Salesperson 1',
      email: 'sales1@example.com',
    },
  },
  {
    id: 'loadout-2',
    loadoutNumber: 'LO-002',
    status: LoadoutStatus.DELIVERED,
    createdAt: new Date('2024-01-03T10:00:00Z'),
    deliveredAt: new Date('2024-01-05T16:00:00Z'), // Late (2.25 days)
    estimatedDeliveryAt: new Date('2024-01-04T15:00:00Z'),
    customer: {
      id: 'cust-2',
      name: 'Customer 2',
      email: 'customer2@example.com',
      address: '456 Oak Ave',
    },
    items: [],
    invoiceId: 'inv-2',
    delivery: {
      id: 'del-2',
      address: '456 Oak Ave',
      scheduledAt: new Date('2024-01-04T15:00:00Z'),
      deliveredAt: new Date('2024-01-05T16:00:00Z'),
    },
    salesperson: {
      id: 'sales-2',
      name: 'Salesperson 2',
      email: 'sales2@example.com',
    },
  },
  {
    id: 'loadout-3',
    loadoutNumber: 'LO-003',
    status: LoadoutStatus.DELIVERED,
    createdAt: new Date('2024-01-08T08:00:00Z'),
    deliveredAt: new Date('2024-01-09T12:00:00Z'), // On time (1.17 days)
    estimatedDeliveryAt: new Date('2024-01-09T17:00:00Z'),
    customer: {
      id: 'cust-3',
      name: 'Customer 3',
      email: 'customer3@example.com',
      address: '789 Pine St',
    },
    items: [],
    invoiceId: 'inv-3',
    delivery: {
      id: 'del-3',
      address: '789 Pine St',
      scheduledAt: new Date('2024-01-09T17:00:00Z'),
      deliveredAt: new Date('2024-01-09T12:00:00Z'),
    },
    salesperson: {
      id: 'sales-3',
      name: 'Salesperson 3',
      email: 'sales3@example.com',
    },
  },
  {
    id: 'loadout-4',
    loadoutNumber: 'LO-004',
    status: LoadoutStatus.IN_PROGRESS,
    createdAt: new Date('2024-01-10T09:00:00Z'),
    estimatedDeliveryAt: new Date('2024-01-12T15:00:00Z'),
    customer: {
      id: 'cust-4',
      name: 'Customer 4',
      email: 'customer4@example.com',
      address: '321 Elm St',
    },
    items: [],
    invoiceId: 'inv-4',
    delivery: {
      id: 'del-4',
      address: '321 Elm St',
      scheduledAt: new Date('2024-01-12T15:00:00Z'),
    },
    salesperson: {
      id: 'sales-4',
      name: 'Salesperson 4',
      email: 'sales4@example.com',
    },
  },
];

describe('calculateDeliveryMetrics', () => {
  it('calculates correct delivery metrics', () => {
    const metrics = calculateDeliveryMetrics(mockLoadouts);

    expect(metrics.totalDeliveries).toBe(3); // Only delivered loadouts
    expect(metrics.onTimeDeliveries).toBe(2); // loadout-1 and loadout-3
    expect(metrics.lateDeliveries).toBe(1); // loadout-2
    expect(metrics.onTimeRate).toBeCloseTo(66.67, 1); // 2/3 * 100
    expect(metrics.averageDeliveryTime).toBeCloseTo(1.54, 1); // Average of 1.2, 2.25, 1.17
  });

  it('handles empty loadout array', () => {
    const metrics = calculateDeliveryMetrics([]);

    expect(metrics.totalDeliveries).toBe(0);
    expect(metrics.onTimeDeliveries).toBe(0);
    expect(metrics.lateDeliveries).toBe(0);
    expect(metrics.onTimeRate).toBe(0);
    expect(metrics.averageDeliveryTime).toBe(0);
    expect(metrics.deliveryTrends).toEqual([]);
  });

  it('filters out non-delivered loadouts', () => {
    const metrics = calculateDeliveryMetrics(mockLoadouts);

    // Should only include 3 delivered loadouts, not the in-progress one
    expect(metrics.totalDeliveries).toBe(3);
  });

  it('handles loadouts without delivery dates', () => {
    const loadoutsWithoutDates = [
      {
        ...mockLoadouts[0],
        deliveredAt: undefined,
      },
    ];

    const metrics = calculateDeliveryMetrics(loadoutsWithoutDates);
    expect(metrics.totalDeliveries).toBe(0);
  });
});

describe('calculateDeliveryTrends', () => {
  it('groups deliveries by week correctly', () => {
    const deliveredLoadouts = mockLoadouts.filter(l => l.status === LoadoutStatus.DELIVERED);
    const trends = calculateDeliveryTrends(deliveredLoadouts);

    expect(trends).toHaveLength(2); // Two different weeks
    expect(trends[0].period).toBe('2024-01-01'); // Week containing Jan 1-2
    expect(trends[1].period).toBe('2024-01-08'); // Week containing Jan 8-9
  });

  it('calculates correct counts per week', () => {
    const deliveredLoadouts = mockLoadouts.filter(l => l.status === LoadoutStatus.DELIVERED);
    const trends = calculateDeliveryTrends(deliveredLoadouts);

    // First week: loadout-1 (on time), loadout-2 (late)
    expect(trends[0].onTimeCount).toBe(1);
    expect(trends[0].lateCount).toBe(1);

    // Second week: loadout-3 (on time)
    expect(trends[1].onTimeCount).toBe(1);
    expect(trends[1].lateCount).toBe(0);
  });

  it('handles empty array', () => {
    const trends = calculateDeliveryTrends([]);
    expect(trends).toEqual([]);
  });
});

describe('calculateOnTimeRate', () => {
  it('calculates on-time rate for specific date range', () => {
    const startDate = new Date('2024-01-01');
    const endDate = new Date('2024-01-05');

    const rate = calculateOnTimeRate(mockLoadouts, startDate, endDate);
    expect(rate).toBeCloseTo(100, 1); // Only loadout-1 is delivered in this range and it's on time
  });

  it('returns 0 for empty date range', () => {
    const startDate = new Date('2024-02-01');
    const endDate = new Date('2024-02-05');

    const rate = calculateOnTimeRate(mockLoadouts, startDate, endDate);
    expect(rate).toBe(0);
  });
});

describe('calculateAverageDeliveryTime', () => {
  it('calculates average delivery time for specific date range', () => {
    const startDate = new Date('2024-01-01');
    const endDate = new Date('2024-01-05');

    const avgTime = calculateAverageDeliveryTime(mockLoadouts, startDate, endDate);
    expect(avgTime).toBeCloseTo(1.2, 1); // Only loadout-1 is delivered in this range (1.2 days)
  });

  it('returns 0 for empty date range', () => {
    const startDate = new Date('2024-02-01');
    const endDate = new Date('2024-02-05');

    const avgTime = calculateAverageDeliveryTime(mockLoadouts, startDate, endDate);
    expect(avgTime).toBe(0);
  });
});

describe('analyzeDeliveryPerformance', () => {
  it('identifies below threshold performance', () => {
    const metrics = {
      totalDeliveries: 100,
      onTimeDeliveries: 85,
      lateDeliveries: 15,
      onTimeRate: 85,
      averageDeliveryTime: 2.0,
      deliveryTrends: [],
    };

    const insights = analyzeDeliveryPerformance(metrics, 90);
    const warningInsight = insights.find(i => i.type === 'warning' && i.title.includes('Below Target'));
    
    expect(warningInsight).toBeDefined();
    expect(warningInsight?.description).toContain('85.0%');
    expect(warningInsight?.recommendation).toContain('route optimization');
  });

  it('identifies excellent performance', () => {
    const metrics = {
      totalDeliveries: 100,
      onTimeDeliveries: 96,
      lateDeliveries: 4,
      onTimeRate: 96,
      averageDeliveryTime: 1.2,
      deliveryTrends: [],
    };

    const insights = analyzeDeliveryPerformance(metrics, 90);
    const successInsight = insights.find(i => i.type === 'success' && i.title.includes('Excellent'));
    
    expect(successInsight).toBeDefined();
    expect(successInsight?.description).toContain('96.0%');
  });

  it('identifies high delivery time issues', () => {
    const metrics = {
      totalDeliveries: 100,
      onTimeDeliveries: 90,
      lateDeliveries: 10,
      onTimeRate: 90,
      averageDeliveryTime: 3.5,
      deliveryTrends: [],
    };

    const insights = analyzeDeliveryPerformance(metrics, 90);
    const timeWarning = insights.find(i => i.title.includes('High Average Delivery Time'));
    
    expect(timeWarning).toBeDefined();
    expect(timeWarning?.description).toContain('3.5 days');
  });

  it('identifies declining trends', () => {
    const metrics = {
      totalDeliveries: 100,
      onTimeDeliveries: 90,
      lateDeliveries: 10,
      onTimeRate: 90,
      averageDeliveryTime: 2.0,
      deliveryTrends: [
        { period: '2024-01-01', onTimeCount: 45, lateCount: 5, averageTime: 2.0 },
        { period: '2024-01-08', onTimeCount: 35, lateCount: 15, averageTime: 2.2 },
      ],
    };

    const insights = analyzeDeliveryPerformance(metrics, 90);
    const trendWarning = insights.find(i => i.title.includes('Declining Performance'));
    
    expect(trendWarning).toBeDefined();
    expect(trendWarning?.description).toContain('decreased');
  });

  it('identifies limited data samples', () => {
    const metrics = {
      totalDeliveries: 5,
      onTimeDeliveries: 4,
      lateDeliveries: 1,
      onTimeRate: 80,
      averageDeliveryTime: 2.0,
      deliveryTrends: [],
    };

    const insights = analyzeDeliveryPerformance(metrics, 90);
    const dataInsight = insights.find(i => i.title.includes('Limited Data Sample'));
    
    expect(dataInsight).toBeDefined();
    expect(dataInsight?.description).toContain('5 deliveries');
  });
});

describe('formatDeliveryTime', () => {
  it('formats hours correctly', () => {
    expect(formatDeliveryTime(0.5)).toBe('12 hours');
    expect(formatDeliveryTime(0.04)).toBe('1 hour');
  });

  it('formats single day correctly', () => {
    expect(formatDeliveryTime(1)).toBe('1 day');
  });

  it('formats multiple days correctly', () => {
    expect(formatDeliveryTime(2.5)).toBe('2.5 days');
    expect(formatDeliveryTime(3.0)).toBe('3.0 days');
  });
});

describe('getDeliveryStatusColor', () => {
  it('returns correct colors for different rates', () => {
    expect(getDeliveryStatusColor(96)).toBe('text-green-600');
    expect(getDeliveryStatusColor(92)).toBe('text-blue-600');
    expect(getDeliveryStatusColor(85)).toBe('text-yellow-600');
    expect(getDeliveryStatusColor(75)).toBe('text-red-600');
  });

  it('handles edge cases correctly', () => {
    expect(getDeliveryStatusColor(95)).toBe('text-green-600');
    expect(getDeliveryStatusColor(90)).toBe('text-blue-600');
    expect(getDeliveryStatusColor(80)).toBe('text-yellow-600');
  });
});