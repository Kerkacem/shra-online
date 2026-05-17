'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { CheckCircle, Package, Truck, Phone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

function OrderSuccessContent() {
  const searchParams = useSearchParams()
  const orderNumber = searchParams.get('order')

  return (
    <div className="container mx-auto px-4 py-16 max-w-2xl" dir="rtl">
      <div className="text-center mb-8">
        <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-gray-900">تم تأكيد طلبك بنجاح!</h1>
        <p className="text-gray-600 mt-2">شكراً لك، سنقوم بالتواصل معك قريباً</p>
      </div>
      {orderNumber && (
        <Card className="mb-8">
          <CardHeader><CardTitle className="text-center">رقم الطلب</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold text-center text-blue-600">{orderNumber}</p><p className="text-sm text-gray-500 text-center mt-2">احتفظ برقم الطلب لمتابعة طلبك</p></CardContent>
        </Card>
      )}
      <div className="space-y-4 mb-8">
        <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg"><Package className="w-6 h-6 text-blue-500 flex-shrink-0 mt-1" /><div><h3 className="font-semibold">جاري تجهيز الطلب</h3><p className="text-sm text-gray-600">سيتم تجهيز طلبك خلال 24 ساعة</p></div></div>
        <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg"><Phone className="w-6 h-6 text-blue-500 flex-shrink-0 mt-1" /><div><h3 className="font-semibold">اتصال تأكيد</h3><p className="text-sm text-gray-600">سنتصل بك لتأكيد الطلب قبل الشحن</p></div></div>
        <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg"><Truck className="w-6 h-6 text-blue-500 flex-shrink-0 mt-1" /><div><h3 className="font-semibold">التوصيل</h3><p className="text-sm text-gray-600">سيصل طلبك خلال 2-6 أيام حسب الولاية</p></div></div>
      </div>
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Button asChild><Link href="/shop">متابعة التسوق</Link></Button>
        <Button variant="outline" asChild><Link href="/">العودة للرئيسية</Link></Button>
      </div>
    </div>
  )
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="container mx-auto px-4 py-16 text-center">جاري التحميل...</div>}>
      <OrderSuccessContent />
    </Suspense>
  )
}
