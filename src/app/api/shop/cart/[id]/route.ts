import { NextResponse } from 'next/server'
import { cartService } from '@/services/cart.service'

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const cart = await cartService.updateQuantity({ cartItemId: id, quantity: body.quantity })
    return NextResponse.json(cart)
  } catch (error) {
    console.error('Update cart item error:', error)
    const message = error instanceof Error ? error.message : 'Failed to update cart item'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { db } = await import('@/lib/db')
    const { cartItems } = await import('@/lib/db/schema')
    const { eq } = await import('drizzle-orm')
    const item = await db.select().from(cartItems).where(eq(cartItems.id, id)).limit(1)
    if (!item.length) return NextResponse.json({ error: 'Cart item not found' }, { status: 404 })
    await cartService.removeItem(item[0].cartId, id)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete cart item error:', error)
    return NextResponse.json({ error: 'Failed to delete cart item' }, { status: 500 })
  }
}
