export enum ShipmentStatus {
  PENDING = 'Pending',
  IN_TRANSIT = 'In Transit',
  DELIVERED = 'Delivered',
  DELAYED = 'Delayed',
}

export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  category: string;
  location: string;
  lastUpdated: string;
}

export interface Shipment {
  id: string;
  trackingId: string;
  origin: string;
  destination: string;
  status: ShipmentStatus;
  estimatedDelivery: string;
  items: string[]; // List of item names or IDs
}

export interface User {
  id: string;
  name: string;
  role: 'admin' | 'manager' | 'staff';
  email: string;
}

export type ViewState = 'dashboard' | 'inventory' | 'shipments' | 'ai-advisor';