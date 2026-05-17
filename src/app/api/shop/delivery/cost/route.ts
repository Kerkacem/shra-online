import { NextResponse } from 'next/server'
import { deliveryService } from '@/services/delivery.service'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const wilayaCode = searchParams.get('wilaya')
    if (!wilayaCode) return NextResponse.json({ error: 'Wilaya code is required' }, { status: 400 })
    const deliveryCost = await deliveryService.getDeliveryCost(wilayaCode)
    return NextResponse.json(deliveryCost)
  } catch (error) {
    console.error('Delivery cost API error:', error)
    const message = error instanceof Error ? error.message : 'Failed to calculate delivery cost'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
