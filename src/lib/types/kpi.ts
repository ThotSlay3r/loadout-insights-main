export interface CustomKPIConfig {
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
  createdAt: Date;
  updatedAt: Date;
}

export interface KPICalculation {
  type: 'sum' | 'average' | 'count' | 'percentage' | 'custom';
  field: string;
  customFormula?: string;
  aggregationPeriod?: 'day' | 'week' | 'month' | 'quarter' | 'year';
}

export interface DisplayFormat {
  type: 'number' | 'currency' | 'percentage';
  decimals: number;
  prefix?: string;
  suffix?: string;
  showTrend: boolean;
}

export interface FilterConfig {
  field: string;
  operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains';
  value: string | number;
}

export interface KPIValidationError {
  field: string;
  message: string;
}

export interface KPICalculationResult {
  value: number;
  trend?: number;
  formattedValue: string;
  error?: string;
}

// Available data sources for KPI calculations
export const KPI_DATA_SOURCES = [
  { value: 'loadouts', label: 'Loadouts' },
  { value: 'invoices', label: 'Invoices' },
  { value: 'deliveries', label: 'Deliveries' },
  { value: 'skus', label: 'SKUs' }
] as const;

// Available fields for each data source
export const KPI_FIELDS = {
  loadouts: [
    { value: 'id', label: 'Count', type: 'count' },
    { value: 'totalAmount', label: 'Total Amount', type: 'sum' },
    { value: 'deliveryTime', label: 'Delivery Time', type: 'average' }
  ],
  invoices: [
    { value: 'id', label: 'Count', type: 'count' },
    { value: 'amount', label: 'Amount', type: 'sum' },
    { value: 'totalAmount', label: 'Total Amount', type: 'sum' }
  ],
  deliveries: [
    { value: 'id', label: 'Count', type: 'count' },
    { value: 'onTimeDelivery', label: 'On-Time Rate', type: 'percentage' }
  ],
  skus: [
    { value: 'id', label: 'Count', type: 'count' },
    { value: 'quantity', label: 'Quantity', type: 'sum' },
    { value: 'revenue', label: 'Revenue', type: 'sum' }
  ]
} as const;

// Available icons for KPIs
export const KPI_ICONS = [
  'TrendingUp',
  'DollarSign',
  'Package',
  'Truck',
  'Users',
  'BarChart3',
  'PieChart',
  'Target',
  'Clock',
  'CheckCircle'
] as const;