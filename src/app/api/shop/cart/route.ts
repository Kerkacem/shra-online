import { NextResponse } from 'next/server'
import { cartService } from '@/services/cart.service'
import { cookies } from 'next/headers'

export async function GET() {
  try {
    const cookieStore = await cookies()
    const sessionId = cookieStore.get('cart_session')?.value
    const cart = await cartService.getOrCreate(undefined, sessionId)
    return NextResponse.json(cart)
  } catch (error) {
    console.error('Get cart error:', error)
    return NextResponse.json({ error: 'Failed to fetch cart' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies()
    let sessionId = cookieStore.get('cart_session')?.value
    if (!sessionId) sessionId = crypto.randomUUID()
    const body = await request.json()
    const cart = await cartService.addToCart({ ...body, sessionId })
    const response = NextResponse.json(cart)
    response.cookies.set('cart_session', sessionId, { httpOnly: true, secure: process.env.NODE_ENV === 'production', maxAge: 60 * 60 * 24 * 30, path: '/' })
    return response
  } catch (error) {
    console.error('Add to cart error:', error)
    const message = error instanceof Error ? error.message : 'Failed to add to cart'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
