import { NextResponse } from 'next/server'
import { productService } from '@/services/product.service'
import type { ProductFilters } from '@/services/product.service'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const filters: ProductFilters = {
      category: searchParams.get('category') ?? undefined,
      search: searchParams.get('search') ?? undefined,
      featured: searchParams.get('featured') === 'true',
      sortBy: (searchParams.get('sortBy') as ProductFilters['sortBy']) ?? 'newest',
      page: parseInt(searchParams.get('page') ?? '1'),
      limit: parseInt(searchParams.get('limit') ?? '20'),
    }
    const minPrice = searchParams.get('minPrice')
    const maxPrice = searchParams.get('maxPrice')
    if (minPrice) filters.minPrice = parseFloat(minPrice)
    if (maxPrice) filters.maxPrice = parseFloat(maxPrice)
    const tags = searchParams.get('tags')
    if (tags) filters.tags = tags.split(',')
    const result = await productService.getAll(filters)
    return NextResponse.json(result)
  } catch (error) {
    console.error('Products API error:', error)
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const product = await productService.create(body)
    return NextResponse.json(product, { status: 201 })
  } catch (error) {
    console.error('Create product error:', error)
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 })
  }
}
