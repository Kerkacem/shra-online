'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ShoppingCart, Heart, Share2, Star, Truck, ShieldCheck, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/input'
import { Separator } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ProductCard } from './product-card'
import { useCart } from '@/hooks/use-cart'
import type { Product } from '@/types/shop'

interface ProductDetailProps { product: Product; related: Product[] }

export function ProductDetail({ product, related }: ProductDetailProps) {
  const { addItem } = useCart()
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)
  const discount = product.compareAtPrice ? Math.round(((parseFloat(product.compareAtPrice) - parseFloat(product.price)) / parseFloat(product.compareAtPrice)) * 100) : 0
  const handleAddToCart = () => { addItem(product.id, quantity) }

  return (
    <div className="container mx-auto px-4 py-8" dir="rtl">
      <nav className="text-sm text-gray-500 mb-6">
        <Link href="/shop" className="hover:text-blue-600">المتجر</Link><span className="mx-2">/</span><span className="text-gray-900">{product.nameAr}</span>
      </nav>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="relative aspect-square bg-gray-100 rounded-xl overflow-hidden mb-4">
            {product.images?.[selectedImage] ? (
              <Image src={product.images[selectedImage]} alt={product.nameAr} fill className="object-cover" />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400"><span className="text-6xl">📦</span></div>
            )}
            {discount > 0 && <Badge className="absolute top-4 right-4 bg-red-500 text-white text-lg px-3 py-1">-{discount}%</Badge>}
          </div>
          {product.images && product.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {product.images.map((img, index) => (
                <button key={index} onClick={() => setSelectedImage(index)} className={`relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 border-2 ${selectedImage === index ? 'border-blue-500' : 'border-transparent'}`}>
                  <Image src={img} alt={`${product.nameAr} ${index + 1}`} fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{product.nameAr}</h1>
          <div className="mt-4 flex items-center gap-4">
            <span className="text-3xl font-bold text-blue-600">{parseFloat(product.price).toLocaleString('ar-DZ')} دج</span>
            {product.compareAtPrice && <span className="text-xl text-gray-400 line-through">{parseFloat(product.compareAtPrice).toLocaleString('ar-DZ')} دج</span>}
          </div>
          {product.stock > 0 ? (
            <Badge className="mt-2 bg-green-100 text-green-700 hover:bg-green-100">متوفر في المخزون</Badge>
          ) : (
            <Badge variant="destructive" className="mt-2">نفذ من المخزون</Badge>
          )}
          <div className="mt-6 space-y-4">
            <div className="flex items-center gap-2 text-sm text-gray-600"><Truck className="w-5 h-5 text-blue-500" /><span>توصيل لجميع ولايات الجزائر (58 ولاية)</span></div>
            <div className="flex items-center gap-2 text-sm text-gray-600"><ShieldCheck className="w-5 h-5 text-blue-500" /><span>ضمان استرجاع خلال 7 أيام</span></div>
          </div>
          <Separator className="my-6" />
          <div className="flex items-center gap-4">
            <div className="flex items-center border rounded-lg">
              <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-3 py-2 hover:bg-gray-100" disabled={quantity <= 1}>-</button>
              <span className="px-4 py-2 font-medium">{quantity}</span>
              <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))} className="px-3 py-2 hover:bg-gray-100" disabled={quantity >= product.stock}>+</button>
            </div>
            <Button size="lg" className="flex-1" onClick={handleAddToCart} disabled={product.stock === 0}><ShoppingCart className="w-5 h-5 ml-2" />أضف إلى السلة</Button>
            <Button variant="outline" size="icon"><Heart className="w-5 h-5" /></Button>
            <Button variant="outline" size="icon"><Share2 className="w-5 h-5" /></Button>
          </div>
          <Button className="w-full mt-4" size="lg" variant="secondary" asChild><Link href="/checkout">اطلب الآن<ArrowRight className="w-5 h-5 mr-2 rotate-180" /></Link></Button>
        </div>
      </div>
      <Tabs defaultValue="description" className="mt-12">
        <TabsList><TabsTrigger value="description">الوصف</TabsTrigger><TabsTrigger value="specs">المواصفات</TabsTrigger><TabsTrigger value="reviews">التقييمات</TabsTrigger></TabsList>
        <TabsContent value="description" className="mt-6"><div className="prose max-w-none" dir="rtl">{product.descriptionAr}</div></TabsContent>
        <TabsContent value="specs" className="mt-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {product.sku && <div className="p-4 bg-gray-50 rounded-lg"><span className="text-gray-500">رمز المنتج</span><p className="font-medium">{product.sku}</p></div>}
            {product.weight && <div className="p-4 bg-gray-50 rounded-lg"><span className="text-gray-500">الوزن</span><p className="font-medium">{product.weight} كغ</p></div>}
            <div className="p-4 bg-gray-50 rounded-lg"><span className="text-gray-500">المخزون</span><p className="font-medium">{product.stock} قطعة</p></div>
          </div>
        </TabsContent>
        <TabsContent value="reviews" className="mt-6">
          <div className="text-center py-8 text-gray-500"><Star className="w-12 h-12 mx-auto text-gray-300 mb-2" /><p>لا توجد تقييمات بعد</p><p className="text-sm">كن أول من يقيم هذا المنتج</p></div>
        </TabsContent>
      </Tabs>
      {related.length > 0 && (
        <div className="mt-12">
          <h2 className="text-2xl font-bold mb-6">منتجات ذات صلة</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">{related.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </div>
      )}
    </div>
  )
}
