'use client'

import { useEffect, useState, useCallback } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { ProductCard } from './product-card'
import { Skeleton } from '@/components/ui/input'
import type { Product } from '@/types/shop'

export function ProductGrid() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [products, setProducts] = useState<Product[]>([])
  const [totalPages, setTotalPages] = useState(1)
  const [isLoading, setIsLoading] = useState(true)

  const fetchProducts = useCallback(async () => {
    setIsLoading(true)
    const params = new URLSearchParams(searchParams.toString())
    if (!params.has('page')) params.set('page', '1')
    if (!params.has('limit')) params.set('limit', '20')
    const response = await fetch(`/api/shop/products?${params.toString()}`)
    const data = await response.json()
    setProducts(data.data)
    setTotalPages(data.totalPages)
    setIsLoading(false)
  }, [searchParams])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('page', page.toString())
    router.push(`/shop?${params.toString()}`)
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="h-48 w-full rounded-lg" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    )
  }

  if (products.length === 0) {
    return <div className="text-center py-16" dir="rtl"><h3 className="text-xl font-semibold text-gray-900">لا توجد منتجات</h3><p className="text-gray-500 mt-2">جرب تغيير معايير البحث</p></div>
  }

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
      {totalPages > 1 && (
        <div className="mt-8 flex justify-center gap-2">
          {Array.from({ length: totalPages }).map((_, i) => (
            <button key={i + 1} onClick={() => handlePageChange(i + 1)}
              className={`px-3 py-1 rounded-md ${parseInt(searchParams.get('page') ?? '1') === i + 1 ? 'bg-blue-600 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}>
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
