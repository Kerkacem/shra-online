'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import { Input, Label, Textarea, Separator } from '@/components/ui/input'
import { RadioGroup, RadioGroupItem } from '@/components/ui/extra'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Select as SelectComp } from '@/components/ui/select'
import { Loader2, MapPin, Phone, User, CreditCard, Truck } from 'lucide-react'
import { useCart } from '@/hooks/use-cart'
import type { Wilaya, DeliveryCost } from '@/types/shop'

const checkoutSchema = z.object({
  customerName: z.string().min(2, 'الاسم مطلوب'),
  customerPhone: z.string().min(10, 'رقم الهاتف يجب أن يكون 10 أرقام على الأقل'),
  customerEmail: z.string().email('بريد إلكتروني غير صحيح').optional().or(z.literal('')),
  wilaya: z.string().min(1, 'الولاية مطلوبة'),
  commune: z.string().optional(),
  address: z.string().min(5, 'العنوان مطلوب'),
  paymentMethod: z.enum(['cod', 'baridimob', 'cib']),
  notes: z.string().optional(),
})

type CheckoutForm = z.infer<typeof checkoutSchema>

export function CheckoutForm() {
  const router = useRouter()
  const { items, subtotal, clearCart } = useCart()
  const [wilayas, setWilayas] = useState<Wilaya[]>([])
  const [deliveryCost, setDeliveryCost] = useState<DeliveryCost | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const form = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { customerName: '', customerPhone: '', customerEmail: '', wilaya: '', commune: '', address: '', paymentMethod: 'cod', notes: '' },
  })

  const selectedWilaya = form.watch('wilaya')

  useEffect(() => { fetch('/api/shop/delivery/wilayas').then(res => res.json()).then(data => setWilayas(data)).catch(console.error) }, [])
  useEffect(() => {
    if (selectedWilaya) fetch(`/api/shop/delivery/cost?wilaya=${selectedWilaya}`).then(res => res.json()).then(data => setDeliveryCost(data)).catch(console.error)
    else setDeliveryCost(null)
  }, [selectedWilaya])

  const total = subtotal + (deliveryCost?.cost ?? 0)

  const onSubmit = async (data: CheckoutForm) => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/shop/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, items: items.map(item => ({ productId: item.productId, quantity: item.quantity })), shippingCost: deliveryCost?.cost ?? 0 }),
      })
      if (!response.ok) { const errorData = await response.json(); throw new Error(errorData.error || 'فشل في إنشاء الطلب') }
      const order = await response.json()
      await clearCart()
      router.push(`/order-success?order=${order.orderNumber}`)
    } catch (err) { setError(err instanceof Error ? err.message : 'حدث خطأ غير متوقع') }
    finally { setIsLoading(false) }
  }

  if (items.length === 0) {
    return <div className="text-center py-16" dir="rtl"><h2 className="text-2xl font-bold text-gray-900">السلة فارغة</h2><p className="text-gray-500 mt-2">أضف منتجات لبدء التسوق</p><Button className="mt-4" onClick={() => router.push('/shop')}>تصفح المنتجات</Button></div>
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} dir="rtl" className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><User className="w-5 h-5" />معلومات شخصية</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2"><Label htmlFor="customerName">الاسم الكامل *</Label><Input id="customerName" {...form.register('customerName')} placeholder="أدخل اسمك الكامل" />{form.formState.errors.customerName && <p className="text-sm text-red-500">{form.formState.errors.customerName.message}</p>}</div>
                <div className="space-y-2"><Label htmlFor="customerPhone">رقم الهاتف *</Label><Input id="customerPhone" {...form.register('customerPhone')} placeholder="0XXX XXX XXX" />{form.formState.errors.customerPhone && <p className="text-sm text-red-500">{form.formState.errors.customerPhone.message}</p>}</div>
              </div>
              <div className="space-y-2"><Label htmlFor="customerEmail">البريد الإلكتروني (اختياري)</Label><Input id="customerEmail" type="email" {...form.register('customerEmail')} placeholder="example@email.com" /></div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><MapPin className="w-5 h-5" />عنوان التوصيل</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2"><Label htmlFor="wilaya">الولاية *</Label><Select onValueChange={(value) => form.setValue('wilaya', value)} value={form.watch('wilaya')}><SelectTrigger><SelectValue placeholder="اختر الولاية" /></SelectTrigger><SelectContent>{wilayas.map((wilaya) => <SelectItem key={wilaya.code} value={wilaya.code}>{wilaya.nameAr} ({wilaya.nameFr})</SelectItem>)}</SelectContent></Select>{form.formState.errors.wilaya && <p className="text-sm text-red-500">{form.formState.errors.wilaya.message}</p>}</div>
                <div className="space-y-2"><Label htmlFor="commune">البلدية (اختياري)</Label><Input id="commune" {...form.register('commune')} placeholder="اسم البلدية" /></div>
              </div>
              <div className="space-y-2"><Label htmlFor="address">العنوان بالتفصيل *</Label><Textarea id="address" {...form.register('address')} placeholder="الحي، الشارع، رقم العمارة..." rows={3} />{form.formState.errors.address && <p className="text-sm text-red-500">{form.formState.errors.address.message}</p>}</div>
              {deliveryCost && <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg text-blue-700"><Truck className="w-5 h-5 flex-shrink-0" /><span>تكلفة التوصيل إلى {deliveryCost.wilayaName}: <strong>{deliveryCost.cost} دج</strong>{deliveryCost.isSouth && ' (الجنوب)'}</span></div>}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><CreditCard className="w-5 h-5" />طريقة الدفع</CardTitle><CardDescription>اختر طريقة الدفع المناسبة لك</CardDescription></CardHeader>
            <CardContent>
              <RadioGroup defaultValue="cod" {...form.register('paymentMethod')}>
                <div className="space-y-3">
                  <Label className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50"><RadioGroupItem value="cod" /><div><p className="font-medium">الدفع عند الاستلام</p><p className="text-sm text-gray-500">ادفع نقداً عند استلام طلبك</p></div></Label>
                  <Label className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50"><RadioGroupItem value="baridimob" /><div><p className="font-medium">بريدي موب</p><p className="text-sm text-gray-500">ادفع عبر تطبيق بريدي موب</p></div></Label>
                  <Label className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50"><RadioGroupItem value="cib" /><div><p className="font-medium">بطاقة CIB</p><p className="text-sm text-gray-500">ادفع ببطاقة البنك</p></div></Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>
          <Card><CardHeader><CardTitle>ملاحظات (اختياري)</CardTitle></CardHeader><CardContent><Textarea {...form.register('notes')} placeholder="أي ملاحظات خاصة بالطلب..." rows={3} /></CardContent></Card>
        </div>
        <div>
          <Card className="sticky top-4">
            <CardHeader><CardTitle>ملخص الطلب</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3 max-h-64 overflow-y-auto">{items.map((item) => <div key={item.id} className="flex justify-between text-sm"><span className="text-gray-600">{item.product.nameAr} × {item.quantity}</span><span className="font-medium">{(parseFloat(item.product.price) * item.quantity).toLocaleString('ar-DZ')} دج</span></div>)}</div>
              <Separator />
              <div className="space-y-2">
                <div className="flex justify-between text-gray-600"><span>المجموع الفرعي</span><span>{subtotal.toLocaleString('ar-DZ')} دج</span></div>
                <div className="flex justify-between text-gray-600"><span>التوصيل</span><span className={deliveryCost?.cost === 0 ? 'text-green-600' : ''}>{deliveryCost?.cost === 0 ? 'مجاني' : `${deliveryCost?.cost ?? 0} دج`}</span></div>
                <Separator />
                <div className="flex justify-between text-lg font-bold"><span>المجموع</span><span className="text-blue-600">{total.toLocaleString('ar-DZ')} دج</span></div>
              </div>
              {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
              <Button type="submit" className="w-full" size="lg" disabled={isLoading}>{isLoading ? <><Loader2 className="w-4 h-4 ml-2 animate-spin" />جاري تأكيد الطلب...</> : 'تأكيد الطلب'}</Button>
              <p className="text-xs text-gray-400 text-center">بالدفع عند الاستلام، لا يتم خصم المبلغ مسبقاً</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}
