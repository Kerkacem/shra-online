import { NextResponse } from 'next/server'
import { deliveryService } from '@/services/delivery.service'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const wilaya = searchParams.get('wilaya')
    if (wilaya) {
      const companies = await deliveryService.getDeliveryCompaniesByWilaya(wilaya)
      return NextResponse.json(companies)
    }
    const companies = await deliveryService.getActiveDeliveryCompanies()
    return NextResponse.json(companies)
  } catch (error) {
    console.error('Delivery companies API error:', error)
    return NextResponse.json({ error: 'Failed to fetch delivery companies' }, { status: 500 })
  }
}
