export enum LoadoutStatus {
  CREATED = 'created',
  IN_PROGRESS = 'in-progress',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled'
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address: string;
}

export interface Salesperson {
  id: string;
  name: string;
  email: string;
  territory?: string;
}

export interface LoadoutItem {
  id: string;
  sku: string;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  category: string;
}

export interface RouteInfo {
  id: string;
  name: string;
  estimatedDuration: number;
  distance: number;
  waypoints: string[];
}

export interface DeliveryInfo {
  id: string;
  address: string;
  scheduledAt: Date;
  deliveredAt?: Date;
  driverName?: string;
  notes?: string;
  signature?: string;
}

export interface Loadout {
  id: string;
  loadoutNumber: string;
  status: LoadoutStatus;
  createdAt: Date;
  deliveredAt?: Date;
  estimatedDeliveryAt: Date;
  customer: Customer;
  items: LoadoutItem[];
  invoiceId: string;
  delivery: DeliveryInfo;
  route?: RouteInfo;
  salesperson: Salesperson;
}