import { NextResponse } from 'next/server'
import { orderService } from '@/services/order.service'
import type { OrderFilters } from '@/services/order.service'
import type { OrderStatus, PaymentStatus } from '@/types/shop'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const filters: OrderFilters = {
      status: searchParams.get('status') as OrderStatus | undefined,
      paymentStatus: searchParams.get('paymentStatus') as PaymentStatus | undefined,
      wilaya: searchParams.get('wilaya') ?? undefined,
      search: searchParams.get('search') ?? undefined,
      page: parseInt(searchParams.get('page') ?? '1'),
      limit: parseInt(searchParams.get('limit') ?? '20'),
    }
    const dateFrom = searchParams.get('dateFrom')
    const dateTo = searchParams.get('dateTo')
    if (dateFrom) filters.dateFrom = new Date(dateFrom)
    if (dateTo) filters.dateTo = new Date(dateTo)
    const result = await orderService.getAll(filters)
    return NextResponse.json(result)
  } catch (error) {
    console.error('Orders API error:', error)
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const order = await orderService.create(body)
    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    console.error('Create order error:', error)
    const message = error instanceof Error ? error.message : 'Failed to create order'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
