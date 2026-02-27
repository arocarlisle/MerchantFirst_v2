export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'delivering' | 'completed' | 'cancelled';

export type DeliveryMethod = 'pickup' | 'delivery' | 'dine-in';

export interface Product {
  id: string;
  name: string;
  price: number;
  deliveryPrice?: number; // Optional higher price for delivery
  description: string;
  imageUrl: string;
  isAvailable: boolean;
  category: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  method: DeliveryMethod;
  timestamp: number;
  deliveryAddress?: string; // Only if method is delivery
  tableId?: string; // Only if method is dine-in
  paymentMethod: 'cash' | 'linepay' | 'credit_card';
  paymentStatus?: 'unpaid' | 'paid';
  invoiceNumber?: string;
  carrierId?: string;
}

export interface StoreProfile {
  name: string;
  address: string;
  isOpen: boolean;
  deliveryFeeBase: number;
  isDeliveryEnabled: boolean;
  invoiceSettings?: {
    enabled: boolean;
    taxId: string;
    companyName: string;
  };
  linePaySettings?: {
    enabled: boolean;
    channelId: string;
    channelSecret: string;
  };
}

export interface Table {
  id: string;
  name: string;
  qrCodeUrl: string;
}

export type Permission = 
  | 'view_dashboard'
  | 'manage_orders'
  | 'manage_menu'
  | 'manage_tables'
  | 'manage_settings'
  | 'view_reports'
  | 'manage_roles';

export interface AdminRole {
  id: string;
  name: string;
  permissions: Permission[];
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  roleId: string;
  isActive: boolean;
}

export interface OperationLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  target: string;
  timestamp: number;
}
