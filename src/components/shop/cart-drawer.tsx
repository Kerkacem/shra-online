'use client'

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/input'
import { Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useCart } from '@/hooks/use-cart'
import type { CartItem, Product } from '@/types/shop'

export function CartDrawer() {
  const { items, isOpen, toggleCart, removeItem, updateQuantity, subtotal, itemCount } = useCart()
  const deliveryCost = subtotal >= 5000 ? 0 : 400
  const total = subtotal + deliveryCost

  return (
    <Sheet open={isOpen} onOpenChange={toggleCart}>
      <SheetContent className="w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2"><ShoppingCart className="w-5 h-5" />سلة التسوق ({itemCount})</SheetTitle>
        </SheetHeader>
        <div className="flex flex-col h-full">
          <div className="flex-1 overflow-y-auto py-4">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <ShoppingCart className="w-16 h-16 text-gray-300 mb-4" />
                <p className="text-gray-500 text-lg">السلة فارغة</p>
                <p className="text-gray-400 text-sm mt-1">أضف منتجات لبدء التسوق</p>
                <Button className="mt-4" onClick={toggleCart} asChild><Link href="/shop">تصفح المنتجات</Link></Button>
              </div>
            ) : (
              <div className="space-y-4">
                {items.map((item: CartItem & { product: Product }) => (
                  <div key={item.id} className="flex gap-4 p-3 bg-gray-50 rounded-lg">
                    <div className="relative w-20 h-20 rounded-md overflow-hidden flex-shrink-0 bg-gray-100">
                      {item.product.images?.[0] ? (
                        <Image src={item.product.images[0]} alt={item.product.nameAr} fill className="object-cover" />
                      ) : (
                        <div className="flex items-center justify-center h-full text-gray-400"><span className="text-2xl">📦</span></div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link href={`/shop/${item.product.slug}`} className="font-medium text-gray-900 line-clamp-1 hover:text-blue-600">{item.product.nameAr}</Link>
                      <p className="text-blue-600 font-semibold mt-1">{parseFloat(item.product.price).toLocaleString('ar-DZ')} دج</p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="icon" className="w-7 h-7" onClick={() => updateQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1}><Minus className="w-3 h-3" /></Button>
                          <span className="w-8 text-center font-medium">{item.quantity}</span>
                          <Button variant="outline" size="icon" className="w-7 h-7" onClick={() => updateQuantity(item.id, item.quantity + 1)}><Plus className="w-3 h-3" /></Button>
                        </div>
                        <Button variant="ghost" size="icon" className="w-7 h-7 text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => removeItem(item.id)}><Trash2 className="w-4 h-4" /></Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          {items.length > 0 && (
            <>
              <Separator />
              <div className="py-4 space-y-3">
                <div className="flex justify-between text-gray-600"><span>المجموع الفرعي</span><span>{subtotal.toLocaleString('ar-DZ')} دج</span></div>
                <div className="flex justify-between text-gray-600"><span>التوصيل</span><span className={deliveryCost === 0 ? 'text-green-600 font-medium' : ''}>{deliveryCost === 0 ? 'مجاني' : `${deliveryCost} دج`}</span></div>
                {deliveryCost > 0 && <p className="text-xs text-gray-400">توصيل مجاني للطلبات فوق 5,000 دج</p>}
                <Separator />
                <div className="flex justify-between text-lg font-bold"><span>المجموع</span><span className="text-blue-600">{total.toLocaleString('ar-DZ')} دج</span></div>
              </div>
              <SheetFooter><Button className="w-full" size="lg" asChild><Link href="/checkout">إتمام الطلب</Link></Button></SheetFooter>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
