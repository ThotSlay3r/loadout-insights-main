import { Loadout, LoadoutStatus, DeliveryMetrics, DeliveryTrend } from '@/lib/types';

/**
 * Calculate delivery performance metrics from loadout data
 */
export function calculateDeliveryMetrics(loadouts: Loadout[]): DeliveryMetrics {
  const deliveredLoadouts = loadouts.filter(
    loadout => loadout.status === LoadoutStatus.DELIVERED && loadout.deliveredAt
  );

  if (deliveredLoadouts.length === 0) {
    return {
      totalDeliveries: 0,
      onTimeDeliveries: 0,
      lateDeliveries: 0,
      onTimeRate: 0,
      averageDeliveryTime: 0,
      deliveryTrends: [],
    };
  }

  let onTimeCount = 0;
  let totalDeliveryTime = 0;

  deliveredLoadouts.forEach(loadout => {
    if (loadout.deliveredAt && loadout.estimatedDeliveryAt) {
      const deliveredTime = new Date(loadout.deliveredAt).getTime();
      const estimatedTime = new Date(loadout.estimatedDeliveryAt).getTime();
      
      if (deliveredTime <= estimatedTime) {
        onTimeCount++;
      }

      // Calculate delivery time in days
      const createdTime = new Date(loadout.createdAt).getTime();
      const deliveryTimeInDays = (deliveredTime - createdTime) / (1000 * 60 * 60 * 24);
      totalDeliveryTime += deliveryTimeInDays;
    }
  });

  const lateCount = deliveredLoadouts.length - onTimeCount;
  const onTimeRate = (onTimeCount / deliveredLoadouts.length) * 100;
  const averageDeliveryTime = totalDeliveryTime / deliveredLoadouts.length;

  return {
    totalDeliveries: deliveredLoadouts.length,
    onTimeDeliveries: onTimeCount,
    lateDeliveries: lateCount,
    onTimeRate,
    averageDeliveryTime,
    deliveryTrends: calculateDeliveryTrends(deliveredLoadouts),
  };
}

/**
 * Calculate delivery trends by time period
 */
export function calculateDeliveryTrends(loadouts: Loadout[]): DeliveryTrend[] {
  // Group loadouts by week
  const weeklyGroups = new Map<string, Loadout[]>();

  loadouts.forEach(loadout => {
    if (loadout.deliveredAt) {
      const deliveryDate = new Date(loadout.deliveredAt);
      const weekStart = getWeekStart(deliveryDate);
      const weekKey = weekStart.toISOString().split('T')[0];

      if (!weeklyGroups.has(weekKey)) {
        weeklyGroups.set(weekKey, []);
      }
      weeklyGroups.get(weekKey)!.push(loadout);
    }
  });

  const trends: DeliveryTrend[] = [];

  weeklyGroups.forEach((weekLoadouts, weekKey) => {
    let onTimeCount = 0;
    let totalDeliveryTime = 0;

    weekLoadouts.forEach(loadout => {
      if (loadout.deliveredAt && loadout.estimatedDeliveryAt) {
        const deliveredTime = new Date(loadout.deliveredAt).getTime();
        const estimatedTime = new Date(loadout.estimatedDeliveryAt).getTime();
        
        if (deliveredTime <= estimatedTime) {
          onTimeCount++;
        }

        // Calculate delivery time in days
        const createdTime = new Date(loadout.createdAt).getTime();
        const deliveryTimeInDays = (deliveredTime - createdTime) / (1000 * 60 * 60 * 24);
        totalDeliveryTime += deliveryTimeInDays;
      }
    });

    const lateCount = weekLoadouts.length - onTimeCount;
    const averageTime = totalDeliveryTime / weekLoadouts.length;

    trends.push({
      period: weekKey,
      onTimeCount,
      lateCount,
      averageTime,
    });
  });

  // Sort by period
  return trends.sort((a, b) => a.period.localeCompare(b.period));
}

/**
 * Get the start of the week (Monday) for a given date
 */
function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
  return new Date(d.setDate(diff));
}

/**
 * Calculate on-time delivery rate for a specific time period
 */
export function calculateOnTimeRate(loadouts: Loadout[], startDate: Date, endDate: Date): number {
  const filteredLoadouts = loadouts.filter(loadout => {
    if (!loadout.deliveredAt) return false;
    
    const deliveryDate = new Date(loadout.deliveredAt);
    return deliveryDate >= startDate && deliveryDate <= endDate;
  });

  if (filteredLoadouts.length === 0) return 0;

  const onTimeCount = filteredLoadouts.filter(loadout => {
    if (!loadout.deliveredAt || !loadout.estimatedDeliveryAt) return false;
    
    const deliveredTime = new Date(loadout.deliveredAt).getTime();
    const estimatedTime = new Date(loadout.estimatedDeliveryAt).getTime();
    
    return deliveredTime <= estimatedTime;
  }).length;

  return (onTimeCount / filteredLoadouts.length) * 100;
}

/**
 * Calculate average delivery time for a specific time period
 */
export function calculateAverageDeliveryTime(loadouts: Loadout[], startDate: Date, endDate: Date): number {
  const filteredLoadouts = loadouts.filter(loadout => {
    if (!loadout.deliveredAt) return false;
    
    const deliveryDate = new Date(loadout.deliveredAt);
    return deliveryDate >= startDate && deliveryDate <= endDate;
  });

  if (filteredLoadouts.length === 0) return 0;

  let totalDeliveryTime = 0;

  filteredLoadouts.forEach(loadout => {
    if (loadout.deliveredAt) {
      const deliveredTime = new Date(loadout.deliveredAt).getTime();
      const createdTime = new Date(loadout.createdAt).getTime();
      const deliveryTimeInDays = (deliveredTime - createdTime) / (1000 * 60 * 60 * 24);
      totalDeliveryTime += deliveryTimeInDays;
    }
  });

  return totalDeliveryTime / filteredLoadouts.length;
}

/**
 * Identify delivery performance issues and recommendations
 */
export interface DeliveryInsight {
  type: 'warning' | 'info' | 'success';
  title: string;
  description: string;
  recommendation?: string;
}

export function analyzeDeliveryPerformance(metrics: DeliveryMetrics, threshold: number = 90): DeliveryInsight[] {
  const insights: DeliveryInsight[] = [];

  // On-time rate analysis
  if (metrics.onTimeRate < threshold) {
    insights.push({
      type: 'warning',
      title: 'Below Target On-Time Rate',
      description: `Current on-time delivery rate is ${metrics.onTimeRate.toFixed(1)}%, below the target of ${threshold}%.`,
      recommendation: 'Consider reviewing route optimization, delivery scheduling, and driver performance.',
    });
  } else if (metrics.onTimeRate >= 95) {
    insights.push({
      type: 'success',
      title: 'Excellent On-Time Performance',
      description: `Outstanding on-time delivery rate of ${metrics.onTimeRate.toFixed(1)}%.`,
    });
  }

  // Average delivery time analysis
  if (metrics.averageDeliveryTime > 3) {
    insights.push({
      type: 'warning',
      title: 'High Average Delivery Time',
      description: `Average delivery time of ${metrics.averageDeliveryTime.toFixed(1)} days is above optimal range.`,
      recommendation: 'Review delivery processes and consider improving logistics efficiency.',
    });
  } else if (metrics.averageDeliveryTime <= 1.5) {
    insights.push({
      type: 'success',
      title: 'Fast Delivery Times',
      description: `Excellent average delivery time of ${metrics.averageDeliveryTime.toFixed(1)} days.`,
    });
  }

  // Trend analysis
  if (metrics.deliveryTrends.length >= 2) {
    const recentTrends = metrics.deliveryTrends.slice(-2);
    const recentOnTimeRate = recentTrends[1].onTimeCount / (recentTrends[1].onTimeCount + recentTrends[1].lateCount) * 100;
    const previousOnTimeRate = recentTrends[0].onTimeCount / (recentTrends[0].onTimeCount + recentTrends[0].lateCount) * 100;
    
    const trendChange = recentOnTimeRate - previousOnTimeRate;
    
    if (trendChange < -5) {
      insights.push({
        type: 'warning',
        title: 'Declining Performance Trend',
        description: `On-time rate has decreased by ${Math.abs(trendChange).toFixed(1)}% in the recent period.`,
        recommendation: 'Investigate recent changes in operations that may be affecting delivery performance.',
      });
    } else if (trendChange > 5) {
      insights.push({
        type: 'success',
        title: 'Improving Performance Trend',
        description: `On-time rate has improved by ${trendChange.toFixed(1)}% in the recent period.`,
      });
    }
  }

  // Volume analysis
  if (metrics.totalDeliveries < 10) {
    insights.push({
      type: 'info',
      title: 'Limited Data Sample',
      description: `Analysis based on ${metrics.totalDeliveries} deliveries. More data will improve accuracy.`,
    });
  }

  return insights;
}

/**
 * Format delivery time for display
 */
export function formatDeliveryTime(days: number): string {
  if (days < 1) {
    const hours = Math.round(days * 24);
    return `${hours} hour${hours !== 1 ? 's' : ''}`;
  } else if (days === 1) {
    return '1 day';
  } else {
    return `${days.toFixed(1)} days`;
  }
}

/**
 * Get delivery status color based on performance
 */
export function getDeliveryStatusColor(onTimeRate: number): string {
  if (onTimeRate >= 95) return 'text-green-600';
  if (onTimeRate >= 90) return 'text-blue-600';
  if (onTimeRate >= 80) return 'text-yellow-600';
  return 'text-red-600';
}