export interface Product {
  id: string
  slug: string
  nameAr: string
  nameFr?: string
  descriptionAr: string
  descriptionFr?: string
  categoryId: string | null
  price: string
  compareAtPrice?: string | null
  costPrice?: string | null
  stock: number
  sku?: string | null
  images: string[]
  tags: string[]
  isActive: boolean
  isFeatured: boolean
  weight?: string | null
  seoTitle?: string | null
  seoDescription?: string | null
  createdAt: Date
  updatedAt: Date
}

export interface Category {
  id: string
  slug: string
  nameAr: string
  nameFr?: string
  descriptionAr?: string
  icon?: string
  image?: string
  isActive: boolean
  sortOrder: number
  createdAt: Date
  updatedAt: Date
}

export interface CartItem {
  id: string
  cartId: string
  productId: string
  quantity: number
  product?: Product
}

export interface Cart {
  id: string
  userId?: string | null
  sessionId?: string | null
  items: CartItem[]
  createdAt: Date
  updatedAt: Date
}

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned'
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded'
export type PaymentMethod = 'cod' | 'baridimob' | 'cib'

export interface Order {
  id: string
  orderNumber: string
  userId?: string | null
  customerName: string
  customerPhone: string
  customerEmail?: string | null
  wilaya: string
  commune?: string | null
  address: string
  subtotal: string
  shippingCost: string
  total: string
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  status: OrderStatus
  notes?: string | null
  trackingNumber?: string | null
  deliveryCompany?: string | null
  deliveredAt?: Date | null
  cancelledAt?: Date | null
  cancelReason?: string | null
  items: OrderItem[]
  createdAt: Date
  updatedAt: Date
}

export interface OrderItem {
  id: string
  orderId: string
  productId?: string | null
  productName: string
  productImage?: string | null
  quantity: number
  price: string
  total: string
}

export interface Article {
  id: string
  slug: string
  titleAr: string
  titleFr?: string
  contentAr: string
  contentFr?: string
  excerptAr?: string | null
  coverImage?: string | null
  authorId?: string | null
  category?: string | null
  tags: string[]
  seoTitle?: string | null
  seoDescription?: string | null
  isPublished: boolean
  publishedAt?: Date | null
  views: number
  createdAt: Date
  updatedAt: Date
}

export interface Wilaya {
  id: string
  code: string
  nameAr: string
  nameFr: string
  deliveryCost?: string | null
  deliveryDays?: number | null
  isSouth: boolean
  description?: string | null
  popularProducts?: string[] | null
}

export interface DeliveryCompany {
  id: string
  name: string
  slug: string
  logo?: string | null
  isActive: boolean
  apiKey?: string | null
  apiSecret?: string | null
  config?: Record<string, any>
}

export interface DeliveryCost {
  wilayaCode: string
  wilayaName: string
  cost: number
  estimatedDays: number
  isSouth: boolean
}

export interface Review {
  id: string
  productId: string
  userId: string
  orderId?: string | null
  rating: number
  title?: string | null
  content?: string | null
  images: string[]
  isApproved: boolean
  createdAt: Date
}
