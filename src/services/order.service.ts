import { db } from '@/lib/db'
import { orders, orderItems, products } from '@/lib/db/schema'
import { eq, desc, sql } from 'drizzle-orm'
import type { Order, OrderItem, OrderStatus, PaymentStatus } from '@/types/shop'
import { productService } from './product.service'

export interface CreateOrderInput {
  customerName: string
  customerPhone: string
  customerEmail?: string
  wilaya: string
  commune?: string
  address: string
  paymentMethod: 'cod' | 'baridimob' | 'cib'
  items: { productId: string; quantity: number }[]
  notes?: string
  shippingCost: number
  userId?: string
}

export interface OrderFilters {
  status?: OrderStatus
  paymentStatus?: PaymentStatus
  wilaya?: string
  dateFrom?: Date
  dateTo?: Date
  search?: string
  page?: number
  limit?: number
}

export interface PaginatedResult<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export class OrderService {
  async create(input: CreateOrderInput): Promise<Order> {
    const orderNumber = this.generateOrderNumber()
    let subtotal = 0
    const itemsToInsert: { productId: string; productName: string; productImage: string | null; quantity: number; price: string; total: string }[] = []
    for (const item of input.items) {
      const product = await productService.getById(item.productId)
      if (!product) throw new Error(`Product not found: ${item.productId}`)
      if (product.stock < item.quantity) throw new Error(`Insufficient stock for: ${product.nameAr}`)
      const itemTotal = parseFloat(product.price) * item.quantity
      subtotal += itemTotal
      itemsToInsert.push({ productId: product.id, productName: product.nameAr, productImage: product.images[0] ?? null, quantity: item.quantity, price: product.price, total: itemTotal.toFixed(2) })
    }
    const total = subtotal + input.shippingCost
    const [newOrder] = await db.insert(orders).values({
      orderNumber, userId: input.userId ?? null, customerName: input.customerName,
      customerPhone: input.customerPhone, customerEmail: input.customerEmail ?? null,
      wilaya: input.wilaya, commune: input.commune ?? null, address: input.address,
      subtotal: subtotal.toFixed(2), shippingCost: input.shippingCost.toFixed(2),
      total: total.toFixed(2), paymentMethod: input.paymentMethod,
      paymentStatus: 'pending', status: 'pending', notes: input.notes ?? null,
    }).returning()
    await db.insert(orderItems).values(itemsToInsert.map(item => ({ orderId: newOrder.id, ...item })))
    for (const item of input.items) await productService.updateStock(item.productId, item.quantity)
    return this.getById(newOrder.id) as Promise<Order>
  }

  async getById(id: string): Promise<Order | null> {
    const orderResult = await db.select().from(orders).where(eq(orders.id, id)).limit(1)
    if (!orderResult.length) return null
    const itemsResult = await db.select().from(orderItems).where(eq(orderItems.orderId, id))
    return { ...(orderResult[0] as Order), items: itemsResult as OrderItem[] }
  }

  async getByOrderNumber(orderNumber: string): Promise<Order | null> {
    const orderResult = await db.select().from(orders).where(eq(orders.orderNumber, orderNumber)).limit(1)
    if (!orderResult.length) return null
    const itemsResult = await db.select().from(orderItems).where(eq(orderItems.orderId, orderResult[0].id))
    return { ...(orderResult[0] as Order), items: itemsResult as OrderItem[] }
  }

  async getByUserId(userId: string): Promise<Order[]> {
    const orderResult = await db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt))
    const ordersWithItems: Order[] = []
    for (const order of orderResult) {
      const itemsResult = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id))
      ordersWithItems.push({ ...(order as Order), items: itemsResult as OrderItem[] })
    }
    return ordersWithItems
  }

  async getAll(filters: OrderFilters = {}): Promise<PaginatedResult<Order>> {
    const { status, paymentStatus, wilaya, dateFrom, dateTo, search, page = 1, limit = 20 } = filters
    const conditions = []
    if (status) conditions.push(eq(orders.status, status))
    if (paymentStatus) conditions.push(eq(orders.paymentStatus, paymentStatus))
    if (wilaya) conditions.push(eq(orders.wilaya, wilaya))
    if (dateFrom) conditions.push(sql`${orders.createdAt} >= ${dateFrom}`)
    if (dateTo) conditions.push(sql`${orders.createdAt} <= ${dateTo}`)
    if (search) conditions.push(sql`(${orders.customerName} ILIKE ${'%' + search + '%'} OR ${orders.orderNumber} ILIKE ${'%' + search + '%'} OR ${orders.customerPhone} ILIKE ${'%' + search + '%'})`)
    const where = conditions.length > 0 ? sql.join(conditions, sql` AND `) : undefined
    const offset = (page - 1) * limit
    const [dataResult, countResult] = await Promise.all([
      db.select().from(orders).where(where).orderBy(desc(orders.createdAt)).limit(limit).offset(offset),
      db.select({ count: sql<number>`count(*)` }).from(orders).where(where),
    ])
    const total = countResult[0]?.count ?? 0
    return { data: dataResult as Order[], total, page, limit, totalPages: Math.ceil(total / limit) }
  }

  async updateStatus(id: string, status: OrderStatus): Promise<Order | null> {
    const updateData: Record<string, any> = { status, updatedAt: new Date() }
    if (status === 'delivered') updateData.deliveredAt = new Date()
    if (status === 'cancelled') updateData.cancelledAt = new Date()
    const result = await db.update(orders).set(updateData).where(eq(orders.id, id)).returning()
    return (result[0] as Order) ?? null
  }

  async updatePaymentStatus(id: string, paymentStatus: PaymentStatus): Promise<Order | null> {
    const result = await db.update(orders).set({ paymentStatus, updatedAt: new Date() }).where(eq(orders.id, id)).returning()
    return (result[0] as Order) ?? null
  }

  async addTracking(id: string, trackingNumber: string, deliveryCompany: string): Promise<Order | null> {
    const result = await db.update(orders).set({ trackingNumber, deliveryCompany, status: 'shipped', updatedAt: new Date() }).where(eq(orders.id, id)).returning()
    return (result[0] as Order) ?? null
  }

  async cancel(id: string, reason: string): Promise<Order | null> {
    const order = await this.getById(id)
    if (!order) return null
    if (order.status === 'delivered' || order.status === 'cancelled') throw new Error('Cannot cancel this order')
    const result = await db.update(orders).set({ status: 'cancelled', cancelReason: reason, cancelledAt: new Date(), updatedAt: new Date() }).where(eq(orders.id, id)).returning()
    for (const item of order.items) {
      if (item.productId) await db.update(products).set({ stock: sql`${products.stock} + ${item.quantity}` }).where(eq(products.id, item.productId))
    }
    return (result[0] as Order) ?? null
  }

  async getStats() {
    const [stats] = await db.select({
      totalOrders: sql<number>`count(*)`, totalRevenue: sql<number>`coalesce(sum(${orders.total}), 0)`,
      pendingOrders: sql<number>`count(*) filter (where ${orders.status} = 'pending')`,
      deliveredOrders: sql<number>`count(*) filter (where ${orders.status} = 'delivered')`,
      cancelledOrders: sql<number>`count(*) filter (where ${orders.status} = 'cancelled')`,
    }).from(orders)
    return { totalOrders: stats?.totalOrders ?? 0, totalRevenue: stats?.totalRevenue ?? 0, pendingOrders: stats?.pendingOrders ?? 0, deliveredOrders: stats?.deliveredOrders ?? 0, cancelledOrders: stats?.cancelledOrders ?? 0 }
  }

  private generateOrderNumber(): string {
    const date = new Date()
    const year = date.getFullYear().toString().slice(-2)
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
    return `DZ${year}${month}${random}`
  }
}

export const orderService = new OrderService()
