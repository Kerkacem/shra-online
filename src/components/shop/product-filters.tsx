'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input, Label } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider, Checkbox } from '@/components/ui/extra'
import type { Category } from '@/types/shop'

export function ProductFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [categories, setCategories] = useState<Category[]>([])
  const [priceRange, setPriceRange] = useState([0, 100000])

  useEffect(() => {
    fetch('/api/shop/categories').then(res => res.json()).then(data => setCategories(data)).catch(console.error)
  }, [])

  const applyFilters = () => {
    const params = new URLSearchParams()
    const category = searchParams.get('category')
    const search = searchParams.get('search')
    const sortBy = searchParams.get('sortBy')
    const featured = searchParams.get('featured')
    if (category) params.set('category', category)
    if (search) params.set('search', search)
    if (sortBy) params.set('sortBy', sortBy)
    if (featured) params.set('featured', featured)
    if (priceRange[0] > 0) params.set('minPrice', priceRange[0].toString())
    if (priceRange[1] < 100000) params.set('maxPrice', priceRange[1].toString())
    router.push(`/shop?${params.toString()}`)
  }

  const resetFilters = () => { router.push('/shop') }

  return (
    <div className="space-y-6 p-4 bg-white rounded-lg border" dir="rtl">
      <div><h3 className="font-semibold text-lg mb-4">تصفية المنتجات</h3></div>
      <div className="space-y-2">
        <Label>البحث</Label>
        <Input placeholder="ابحث عن منتج..." defaultValue={searchParams.get('search') ?? ''}
          onChange={(e) => { const params = new URLSearchParams(searchParams.toString()); e.target.value ? params.set('search', e.target.value) : params.delete('search'); router.push(`/shop?${params.toString()}`) }} />
      </div>
      <div className="space-y-2">
        <Label>التصنيف</Label>
        <Select value={searchParams.get('category') ?? 'all'}
          onValueChange={(value) => { const params = new URLSearchParams(searchParams.toString()); value === 'all' ? params.delete('category') : params.set('category', value); router.push(`/shop?${params.toString()}`) }}>
          <SelectTrigger><SelectValue placeholder="جميع التصنيفات" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع التصنيفات</SelectItem>
            {categories.map((cat) => <SelectItem key={cat.id} value={cat.id}>{cat.nameAr}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>نطاق السعر (دج)</Label>
        <Slider defaultValue={[priceRange[0], priceRange[1]]} max={100000} step={100} onValueChange={setPriceRange} />
        <div className="flex justify-between text-sm text-gray-500">
          <span>{priceRange[0].toLocaleString('ar-DZ')} دج</span>
          <span>{priceRange[1].toLocaleString('ar-DZ')} دج</span>
        </div>
      </div>
      <div className="space-y-2">
        <Label>الترتيب</Label>
        <Select defaultValue={searchParams.get('sortBy') ?? 'newest'}
          onValueChange={(value) => { const params = new URLSearchParams(searchParams.toString()); params.set('sortBy', value); router.push(`/shop?${params.toString()}`) }}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">الأحدث</SelectItem>
            <SelectItem value="oldest">الأقدم</SelectItem>
            <SelectItem value="price_asc">السعر: من الأقل للأعلى</SelectItem>
            <SelectItem value="price_desc">السعر: من الأعلى للأقل</SelectItem>
            <SelectItem value="name">الاسم</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center space-x-2 space-x-reverse">
        <Checkbox id="featured" checked={searchParams.get('featured') === 'true'}
          onCheckedChange={(checked) => { const params = new URLSearchParams(searchParams.toString()); checked ? params.set('featured', 'true') : params.delete('featured'); router.push(`/shop?${params.toString()}`) }} />
        <Label htmlFor="featured">منتجات مميزة فقط</Label>
      </div>
      <div className="flex gap-2">
        <Button className="flex-1" onClick={applyFilters}>تطبيق</Button>
        <Button variant="outline" onClick={resetFilters}>إعادة تعيين</Button>
      </div>
    </div>
  )
}
