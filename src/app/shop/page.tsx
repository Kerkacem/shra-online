import { Suspense } from 'react'
import { Metadata } from 'next'
import { ProductGrid } from '@/components/shop/product-grid'
import { ProductFilters } from '@/components/shop/product-filters'
import { Skeleton } from '@/components/ui/input'

export const metadata: Metadata = {
  title: 'شراء اون لاين - تسوق أفضل المنتجات في الجزائر',
  description: 'اكتشف تشكيلة واسعة من المنتجات بأسعار منافسة مع التوصيل لجميع ولايات الجزائر.',
}

export default function ShopPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8" dir="rtl">
        <h1 className="text-3xl font-bold text-gray-900">شراء اون لاين</h1>
        <p className="text-gray-600 mt-2">تسوق أفضل المنتجات بأسعار منافسة مع التوصيل لجميع ولايات الجزائر</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <aside className="lg:col-span-1">
          <Suspense fallback={<Skeleton className="h-64 w-full" />}><ProductFilters /></Suspense>
        </aside>
        <main className="lg:col-span-3">
          <Suspense fallback={<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="space-y-3"><Skeleton className="h-48 w-full rounded-lg" /><Skeleton className="h-4 w-3/4" /><Skeleton className="h-4 w-1/2" /></div>)}</div>}><ProductGrid /></Suspense>
        </main>
      </div>
    </div>
  )
}
