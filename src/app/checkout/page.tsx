import { Metadata } from 'next'
import { CheckoutForm } from '@/components/shop/checkout-form'

export const metadata: Metadata = {
  title: 'إتمام الطلب - شراء اون لاين',
  description: 'أكمل طلبك الآن مع التوصيل لجميع ولايات الجزائر والدفع عند الاستلام.',
}

export default function CheckoutPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8" dir="rtl">
        <h1 className="text-3xl font-bold text-gray-900">إتمام الطلب</h1>
        <p className="text-gray-600 mt-2">أكمل المعلومات التالية لتأكيد طلبك</p>
      </div>
      <CheckoutForm />
    </div>
  )
}
