export type ProductCategory = 'Grocery' | 'Fruits' | 'Vegetables' | 'Household Items';

export type FilterCategory = 'All' | ProductCategory;

export type FulfillmentMethod = 'delivery' | 'pickup';

export type OrderStatus =
  | 'Order Confirmed'
  | 'Packing Fresh Items'
  | 'Out for Delivery'
  | 'Ready for Pickup'
  | 'Delivered';

export type PaymentMethod = 'Card (Online Demo)' | 'Cash on Delivery';

export type PaymentStatus = 'Paid (Online Demo)' | 'Due on Delivery (COD)' | 'Collected by Rider';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  description: string;
  unit: string;
  price: number;
  originalPrice?: number;
  badge?: {
    label: string;
    tone: 'tertiary' | 'secondary';
  };
  imageUrl: string;
  origin: string;
  highlights: string[];
  nutritionOrDetails: string;
  stock: number;
  isWeeklyDeal?: boolean;
}

export interface CategoryInfo {
  id: ProductCategory;
  title: string;
  subtitle: string;
  icon: string;
  itemCount: number;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface CustomerProfile {
  name: string;
  email: string;
  phone: string;
  address: string;
  postalCode: string;
}

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  unit: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  fulfillment: FulfillmentMethod;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  transactionRef?: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  pickupWindow?: string;
  assignedRider?: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  estimatedTime: string;
}

export interface DeliveryRider {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  zone: string;
}
