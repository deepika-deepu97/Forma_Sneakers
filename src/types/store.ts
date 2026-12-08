import type { SilhouetteKey } from '@/data/sneakerImages';
import type { ColorGradeProfile } from '@/utils/sneakerStudio';
import type { SneakerSize } from '@/components/SneakerProductHero';

export type SneakerCategory =
  | 'Running'
  | 'Walking'
  | 'Casual'
  | 'Lifestyle'
  | 'Streetwear'
  | 'Retro'
  | 'High-Top'
  | 'Low-Top'
  | 'Chunky'
  | 'Minimal'
  | 'Training'
  | 'Basketball'
  | 'Skateboarding'
  | 'Limited-Edition';

export interface Brand {
  id: string;
  name: string;
  slug: string;
  origin: string;
  founded: number;
  tagline: string;
  description: string;
  heroSilhouette: SilhouetteKey;
}

export interface ProductColourVariant {
  id: string;
  name: string;
  swatch: string;
  tint: string;
  silhouette: SilhouetteKey;
  gradeKey: string;
  grade?: ColorGradeProfile;
  altViewSrc?: string;
  soldOutSizes?: string[];
  stockBySize?: Record<string, number>;
}

export interface SneakerProduct {
  id: string;
  slug: string;
  sku: string;
  brandId: string;
  brandName: string;
  name: string;
  eyebrow: string;
  category: SneakerCategory;
  styles: SneakerCategory[];
  price: number;
  originalPrice?: number;
  description: string;
  specs: {
    upper: string;
    midsole: string;
    outsole: string;
    weight: string;
    fit: string;
  };
  sizes: SneakerSize[];
  variants: ProductColourVariant[];
  rating: number;
  reviews: number;
  inStock: boolean;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isTrending?: boolean;
  isBestSeller?: boolean;
  isLimitedEdition?: boolean;
  releaseOrder: number;
}

export interface CartItem {
  id: string;
  productId: string;
  variantName: string;
  size: string;
  quantity: number;
  unitPrice: number;
}

export interface WishlistEntry {
  productId: string;
  variantName: string;
  addedAt: number;
}

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  isDefault: boolean;
}

export interface OrderLineItem {
  productId: string;
  productName: string;
  brandName: string;
  variantName: string;
  size: string;
  quantity: number;
  unitPrice: number;
}

export type DemoPaymentMethod = 'demo-upi' | 'demo-card' | 'demo-cod';
export type OrderStatus = 'confirmed' | 'preparing' | 'shipped' | 'delivered';

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: Omit<Address, 'id' | 'isDefault'>;
  items: OrderLineItem[];
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  promoCode: string;
  total: number;
  paymentMethod: DemoPaymentMethod;
  status: OrderStatus;
  isDemoOrder: true;
  createdAt: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  photoURL?: string;
  isDemoAuth?: boolean;
}

export type AppPage =
  | { name: 'home' }
  | { name: 'catalog'; brandSlug?: string; category?: SneakerCategory; collection?: 'featured' | 'new' | 'trending' | 'bestsellers' | 'limited'; query?: string }
  | { name: 'product'; productSlug: string }
  | { name: 'cart' }
  | { name: 'wishlist' }
  | { name: 'checkout' }
  | { name: 'order-confirmation'; orderId: string }
  | { name: 'account'; tab?: 'profile' | 'orders' | 'addresses' | 'wishlist' };
