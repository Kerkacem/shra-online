import { pgTable, text, timestamp, uuid, boolean, integer, numeric, jsonb } from 'drizzle-orm/pg-core'
import type { InferSelectModel, InferInsertModel } from 'drizzle-orm'

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  name: text('name'),
  phone: text('phone'),
  image: text('image'),
  emailVerified: boolean('email_verified').default(false),
  role: text('role').default('user'),
  lastLoginAt: timestamp('last_login_at'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
})

export const sessions = pgTable('sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  token: text('token').notNull().unique(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
})

export const categories = pgTable('categories', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: text('slug').notNull().unique(),
  nameAr: text('name_ar').notNull(),
  nameFr: text('name_fr'),
  descriptionAr: text('description_ar'),
  icon: text('icon'),
  image: text('image'),
  isActive: boolean('is_active').default(true),
  sortOrder: integer('sort_order').default(0),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
})

export const products = pgTable('products', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: text('slug').notNull().unique(),
  nameAr: text('name_ar').notNull(),
  nameFr: text('name_fr'),
  descriptionAr: text('description_ar').notNull(),
  descriptionFr: text('description_fr'),
  categoryId: uuid('category_id').references(() => categories.id),
  price: numeric('price').notNull(),
  compareAtPrice: numeric('compare_at_price'),
  costPrice: numeric('cost_price'),
  stock: integer('stock').default(0).notNull(),
  sku: text('sku'),
  images: text('images').array().default([]),
  tags: text('tags').array().default([]),
  isActive: boolean('is_active').default(true),
  isFeatured: boolean('is_featured').default(false),
  weight: numeric('weight'),
  seoTitle: text('seo_title'),
  seoDescription: text('seo_description'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
})

export const cart = pgTable('cart', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id),
  sessionId: text('session_id'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
})

export const cartItems = pgTable('cart_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  cartId: uuid('cart_id').references(() => cart.id).notNull(),
  productId: uuid('product_id').references(() => products.id).notNull(),
  quantity: integer('quantity').notNull().default(1),
  createdAt: timestamp('created_at').defaultNow(),
})

export const orders = pgTable('orders', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderNumber: text('order_number').notNull().unique(),
  userId: uuid('user_id').references(() => users.id),
  customerName: text('customer_name').notNull(),
  customerPhone: text('customer_phone').notNull(),
  customerEmail: text('customer_email'),
  wilaya: text('wilaya').notNull(),
  commune: text('commune'),
  address: text('address').notNull(),
  subtotal: numeric('subtotal').notNull(),
  shippingCost: numeric('shipping_cost').notNull(),
  total: numeric('total').notNull(),
  paymentMethod: text('payment_method').notNull().default('cod'),
  paymentStatus: text('payment_status').notNull().default('pending'),
  status: text('status').notNull().default('pending'),
  notes: text('notes'),
  trackingNumber: text('tracking_number'),
  deliveryCompany: text('delivery_company'),
  deliveredAt: timestamp('delivered_at'),
  cancelledAt: timestamp('cancelled_at'),
  cancelReason: text('cancel_reason'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
})

export const orderItems = pgTable('order_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderId: uuid('order_id').references(() => orders.id).notNull(),
  productId: uuid('product_id').references(() => products.id),
  productName: text('product_name').notNull(),
  productImage: text('product_image'),
  quantity: integer('quantity').notNull(),
  price: numeric('price').notNull(),
  total: numeric('total').notNull(),
})

export const articles = pgTable('articles', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: text('slug').notNull().unique(),
  titleAr: text('title_ar').notNull(),
  titleFr: text('title_fr'),
  contentAr: text('content_ar').notNull(),
  contentFr: text('content_fr'),
  excerptAr: text('excerpt_ar'),
  coverImage: text('cover_image'),
  authorId: uuid('author_id').references(() => users.id),
  category: text('category'),
  tags: text('tags').array().default([]),
  seoTitle: text('seo_title'),
  seoDescription: text('seo_description'),
  isPublished: boolean('is_published').default(false),
  publishedAt: timestamp('published_at'),
  views: integer('views').default(0),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
})

export const wilayas = pgTable('wilayas', {
  id: uuid('id').primaryKey().defaultRandom(),
  code: text('code').notNull().unique(),
  nameAr: text('name_ar').notNull(),
  nameFr: text('name_fr').notNull(),
  deliveryCost: numeric('delivery_cost'),
  deliveryDays: integer('delivery_days'),
  isSouth: boolean('is_south').default(false),
  description: text('description'),
  popularProducts: text('popular_products').array().default([]),
})

export const deliveryCompanies = pgTable('delivery_companies', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  logo: text('logo'),
  isActive: boolean('is_active').default(true),
  apiKey: text('api_key'),
  apiSecret: text('api_secret'),
  config: jsonb('config'),
})

export const reviews = pgTable('reviews', {
  id: uuid('id').primaryKey().defaultRandom(),
  productId: uuid('product_id').references(() => products.id).notNull(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  orderId: uuid('order_id').references(() => orders.id),
  rating: integer('rating').notNull(),
  title: text('title'),
  content: text('content'),
  images: text('images').array().default([]),
  isApproved: boolean('is_approved').default(false),
  createdAt: timestamp('created_at').defaultNow(),
})

// Type exports
export type User = InferSelectModel<typeof users>
export type NewUser = InferInsertModel<typeof users>
export type Category = InferSelectModel<typeof categories>
export type NewCategory = InferInsertModel<typeof categories>
export type Product = InferSelectModel<typeof products>
export type NewProduct = InferInsertModel<typeof products>
export type Cart = InferSelectModel<typeof cart>
export type NewCart = InferInsertModel<typeof cart>
export type CartItem = InferSelectModel<typeof cartItems>
export type NewCartItem = InferInsertModel<typeof cartItems>
export type Order = InferSelectModel<typeof orders>
export type NewOrder = InferInsertModel<typeof orders>
export type OrderItem = InferSelectModel<typeof orderItems>
export type NewOrderItem = InferInsertModel<typeof orderItems>
export type Article = InferSelectModel<typeof articles>
export type NewArticle = InferInsertModel<typeof articles>
export type Wilaya = InferSelectModel<typeof wilayas>
export type NewWilaya = InferInsertModel<typeof wilayas>
export type DeliveryCompany = InferSelectModel<typeof deliveryCompanies>
export type NewDeliveryCompany = InferInsertModel<typeof deliveryCompanies>
export type Review = InferSelectModel<typeof reviews>
export type NewReview = InferInsertModel<typeof reviews>
