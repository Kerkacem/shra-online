import { db } from '@/lib/db'
import { cart, cartItems, products } from '@/lib/db/schema'
import { eq, and, sql } from 'drizzle-orm'
import type { Cart, CartItem, Product } from '@/types/shop'

export interface AddToCartInput { productId: string; quantity: number; userId?: string; sessionId: string }
export interface UpdateCartItemInput { cartItemId: string; quantity: number }

export class CartService {
  async getOrCreate(userId?: string, sessionId?: string): Promise<Cart & { items: (CartItem & { product: Product })[] }> {
    let userCart = null
    if (userId) userCart = await db.select().from(cart).where(eq(cart.userId, userId)).limit(1)
    if (!userCart?.length && sessionId) userCart = await db.select().from(cart).where(eq(cart.sessionId, sessionId)).limit(1)
    if (!userCart?.length) {
      const [newCart] = await db.insert(cart).values({ userId: userId ?? null, sessionId: sessionId ?? null }).returning()
      userCart = [newCart]
    }
    const items = await this.getCartItems(userCart[0].id)
    return { ...userCart[0], items } as Cart & { items: (CartItem & { product: Product })[] }
  }

  async addToCart(input: AddToCartInput): Promise<Cart & { items: (CartItem & { product: Product })[] }> {
    const product = await db.select().from(products).where(eq(products.id, input.productId)).limit(1)
    if (!product.length) throw new Error('Product not found')
    if (product[0].stock < input.quantity) throw new Error('Insufficient stock')
    const userCart = await this.getOrCreate(input.userId, input.sessionId)
    const existingItem = await db.select().from(cartItems).where(and(eq(cartItems.cartId, userCart.id), eq(cartItems.productId, input.productId))).limit(1)
    if (existingItem.length) {
      await db.update(cartItems).set({ quantity: existingItem[0].quantity + input.quantity }).where(eq(cartItems.id, existingItem[0].id))
    } else {
      await db.insert(cartItems).values({ cartId: userCart.id, productId: input.productId, quantity: input.quantity })
    }
    await db.update(cart).set({ updatedAt: new Date() }).where(eq(cart.id, userCart.id))
    return this.getOrCreate(input.userId, input.sessionId)
  }

  async updateQuantity(input: UpdateCartItemInput): Promise<Cart & { items: (CartItem & { product: Product })[] }> {
    if (input.quantity <= 0) {
      const item = await db.select().from(cartItems).where(eq(cartItems.id, input.cartItemId)).limit(1)
      if (item.length) { await this.removeItem(item[0].cartId, input.cartItemId); return this.getCartByItemId(item[0].cartId) }
    }
    await db.update(cartItems).set({ quantity: input.quantity }).where(eq(cartItems.id, input.cartItemId))
    const item = await db.select().from(cartItems).where(eq(cartItems.id, input.cartItemId)).limit(1)
    if (item.length) { await db.update(cart).set({ updatedAt: new Date() }).where(eq(cart.id, item[0].cartId)); return this.getCartByItemId(item[0].cartId) }
    throw new Error('Cart item not found')
  }

  async removeItem(cartId: string, cartItemId: string): Promise<void> {
    await db.delete(cartItems).where(and(eq(cartItems.cartId, cartId), eq(cartItems.id, cartItemId)))
    await db.update(cart).set({ updatedAt: new Date() }).where(eq(cart.id, cartId))
  }

  async clearCart(cartId: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.cartId, cartId))
    await db.update(cart).set({ updatedAt: new Date() }).where(eq(cart.id, cartId))
  }

  async mergeCarts(sessionCartId: string, userId: string): Promise<Cart & { items: (CartItem & { product: Product })[] }> {
    const sessionCart = await db.select().from(cart).where(eq(cart.id, sessionCartId)).limit(1)
    const userCart = await db.select().from(cart).where(eq(cart.userId, userId)).limit(1)
    if (!sessionCart.length) return this.getOrCreate(userId)
    if (!userCart.length) { await db.update(cart).set({ userId }).where(eq(cart.id, sessionCart[0].id)); return this.getOrCreate(userId) }
    const sessionItems = await db.select().from(cartItems).where(eq(cartItems.cartId, sessionCart[0].id))
    for (const item of sessionItems) {
      const existingItem = await db.select().from(cartItems).where(and(eq(cartItems.cartId, userCart[0].id), eq(cartItems.productId, item.productId))).limit(1)
      if (existingItem.length) await db.update(cartItems).set({ quantity: existingItem[0].quantity + item.quantity }).where(eq(cartItems.id, existingItem[0].id))
      else await db.insert(cartItems).values({ cartId: userCart[0].id, productId: item.productId, quantity: item.quantity })
    }
    await db.delete(cartItems).where(eq(cartItems.cartId, sessionCart[0].id))
    await db.delete(cart).where(eq(cart.id, sessionCart[0].id))
    return this.getOrCreate(userId)
  }

  async getCartSummary(cartId: string) {
    const items = await this.getCartItems(cartId)
    const subtotal = items.reduce((sum, item) => sum + parseFloat(item.product.price) * item.quantity, 0)
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
    return { items, subtotal, itemCount }
  }

  private async getCartItems(cartId: string): Promise<(CartItem & { product: Product })[]> {
    const items = await db.select().from(cartItems).where(eq(cartItems.cartId, cartId))
    const itemsWithProduct: (CartItem & { product: Product })[] = []
    for (const item of items) {
      const product = await db.select().from(products).where(eq(products.id, item.productId)).limit(1)
      if (product.length) itemsWithProduct.push({ ...item, product: product[0] as Product })
    }
    return itemsWithProduct
  }

  private async getCartByItemId(cartId: string): Promise<Cart & { items: (CartItem & { product: Product })[] }> {
    const cartResult = await db.select().from(cart).where(eq(cart.id, cartId)).limit(1)
    if (!cartResult.length) throw new Error('Cart not found')
    const items = await this.getCartItems(cartResult[0].id)
    return { ...cartResult[0], items } as Cart & { items: (CartItem & { product: Product })[] }
  }
}

export const cartService = new CartService()
