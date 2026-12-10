export type AppView = 'storefront' | 'ledger';

export type ProductCategory = 'all' | 'milk' | 'butter_ghee' | 'cultured' | 'cheese';

export interface ProductVariant {
  sku: string;
  size: string;
  price: number;
  bottleDeposit: number;
  stock: number;
}

export interface DairyProduct {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  originHerd: string;
  butterfat: string;
  protein: string;
  pasteurization: string;
  shelfLife: string;
  description: string;
  image: string;
  subscribable: boolean;
  variants: ProductVariant[];
}

export interface CartItem {
  productId: string;
  variantSku: string;
  name: string;
  size: string;
  price: number;
  bottleDeposit: number;
  quantity: number;
  image: string;
}

export type DeliveryFrequency = 'daily' | 'alternate' | 'weekdays' | 'weekends';
export type DeliverySlot = 'early' | 'morning';

export interface SubscriptionPlan {
  id: string;
  productId: string;
  productName: string;
  size: string;
  pricePerUnit: number;
  quantity: number;
  frequency: DeliveryFrequency;
  slot: DeliverySlot;
  status: 'active' | 'paused';
  customerName: string;
  zone: string;
  address: string;
  startDate: string;
  bottlesOut: number;
}

export interface MilkYieldBatch {
  id: string;
  date: string;
  session: 'Morning' | 'Evening';
  herdName: string;
  cowsMilked: number;
  litersCollected: number;
  fatPercent: number;
  snfPercent: number;
  tempCelsius: number;
  qualityStatus: 'Passed' | 'Hold';
  notes: string;
}

export type RouteStopStatus = 'Scheduled' | 'Dispatched' | 'Delivered';

export interface DeliveryRouteStop {
  id: string;
  customerName: string;
  zone: string;
  address: string;
  itemsSummary: string;
  litersTotal: number;
  slot: DeliverySlot;
  status: RouteStopStatus;
  bottlesToCollect: number;
  bottlesCollected: number;
  orderType: 'Subscription' | 'One-Time';
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  zone: string;
  paymentMethod: 'Cash on Delivery' | 'Monthly Statement';
  items: CartItem[];
  subtotal: number;
  bottleDepositTotal: number;
  deliveryFee: number;
  totalAmount: number;
  deliveryNotes: string;
  status: 'Confirmed';
}
