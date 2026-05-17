import Link from 'next/link'
import { ShoppingCart, Truck, ShieldCheck, Star, ArrowRight, Package } from 'lucide-react'

export default function HomePage() {
  return (
    <main dir="rtl" className="min-h-screen">
      <section className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white">
        <div className="container mx-auto px-4 py-24">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">شراء اون لاين في الجزائر</h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-8">تسوق أفضل المنتجات بأسعار منافسة مع التوصيل لجميع ولايات الجزائر الـ 58</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/shop" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-blue-700 rounded-xl font-bold text-lg hover:bg-blue-50 transition-colors">
                تسوق الآن<ArrowRight className="w-5 h-5 rotate-180" />
              </Link>
              <Link href="/login" className="inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-white text-white rounded-xl font-bold text-lg hover:bg-white/10 transition-colors">
                تسجيل الدخول
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-gray-50 to-transparent" />
      </section>

      <section className="bg-gray-50 py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">لماذا تختارنا؟</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="bg-white p-8 rounded-2xl shadow-sm text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4"><Truck className="w-8 h-8 text-blue-600" /></div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">توصيل سريع</h3>
              <p className="text-gray-600">توصيل لجميع ولايات الجزائر الـ 58 خلال 2-6 أيام</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-sm text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"><ShieldCheck className="w-8 h-8 text-green-600" /></div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">دفع آمن</h3>
              <p className="text-gray-600">الدفع عند الاستلام أو عبر بريدي موب وبطاقة CIB</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-sm text-center">
              <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4"><Star className="w-8 h-8 text-amber-600" /></div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">جودة مضمونة</h3>
              <p className="text-gray-600">ضمان استرجاع خلال 7 أيام على جميع المنتجات</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="bg-blue-600 rounded-2xl p-12 text-center text-white max-w-4xl mx-auto">
            <Package className="w-16 h-16 mx-auto mb-4 text-blue-200" />
            <h2 className="text-3xl font-bold mb-4">ابدأ التسوق الآن</h2>
            <p className="text-xl text-blue-100 mb-8">اكتشف تشكيلة واسعة من المنتجات بأسعار منافسة</p>
            <Link href="/shop" className="inline-flex items-center gap-2 px-8 py-4 bg-white text-blue-700 rounded-xl font-bold text-lg hover:bg-blue-50 transition-colors">
              تصفح المنتجات<ArrowRight className="w-5 h-5 rotate-180" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="bg-gray-900 text-gray-400 py-8">
        <div className="container mx-auto px-4 text-center">
          <p>© 2026 شراء اون لاين - جميع الحقوق محفوظة</p>
        </div>
      </footer>
    </main>
  )
}
