'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/input'
import type { Product } from '@/types/shop'
import { useCart } from '@/hooks/use-cart'

interface ProductCardProps { product: Product }

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart()
  const discount = product.compareAtPrice ? Math.round(((parseFloat(product.compareAtPrice) - parseFloat(product.price)) / parseFloat(product.compareAtPrice)) * 100) : 0

  return (
    <div dir="rtl" className="group relative bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300">
      <Link href={`/shop/${product.slug}`} className="block">
        <div className="relative aspect-square bg-gray-100 overflow-hidden">
          {product.images?.[0] ? (
            <Image src={product.images[0]} alt={product.nameAr} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400"><span className="text-4xl">📦</span></div>
          )}
          {discount > 0 && <Badge className="absolute top-2 right-2 bg-red-500 text-white">-{discount}%</Badge>}
          {product.isFeatured && <Badge className="absolute top-2 left-2 bg-amber-500 text-white">مميز</Badge>}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <Badge variant="destructive" className="text-lg px-4 py-2">نفذ من المخزون</Badge>
            </div>
          )}
        </div>
      </Link>
      <div className="p-4">
        <Link href={`/shop/${product.slug}`}>
          <h3 className="font-semibold text-gray-900 line-clamp-2 hover:text-blue-600 transition-colors">{product.nameAr}</h3>
        </Link>
        <div className="mt-2 flex items-center gap-2">
          <span className="text-xl font-bold text-blue-600">{parseFloat(product.price).toLocaleString('ar-DZ')} دج</span>
          {product.compareAtPrice && <span className="text-sm text-gray-400 line-through">{parseFloat(product.compareAtPrice).toLocaleString('ar-DZ')} دج</span>}
        </div>
        {product.stock > 0 && product.stock <= 5 && <p className="mt-1 text-sm text-red-500">تبقى {product.stock} فقط!</p>}
        <Button className="w-full mt-3" disabled={product.stock === 0} onClick={() => addItem(product.id, 1)}>
          <ShoppingCart className="w-4 h-4 ml-2" />
          {product.stock === 0 ? 'نفذ من المخزون' : 'أضف إلى السلة'}
        </Button>
      </div>
    </div>
  )
}
