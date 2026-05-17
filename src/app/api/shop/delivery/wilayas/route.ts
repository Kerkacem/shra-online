import { NextResponse } from 'next/server'
import { deliveryService } from '@/services/delivery.service'

export async function GET() {
  try {
    const wilayas = await deliveryService.getAllWilayas()
    return NextResponse.json(wilayas)
  } catch (error) {
    console.error('Wilayas API error:', error)
    return NextResponse.json({ error: 'Failed to fetch wilayas' }, { status: 500 })
  }
}
