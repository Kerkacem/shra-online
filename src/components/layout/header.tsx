import Link from 'next/link'
import { ShoppingCart, Menu, Search, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CartButton } from '@/components/shop/cart-button'

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60" dir="rtl">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl text-gray-900 hidden sm:inline">شراء اون لاين</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/" className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors">الرئيسية</Link>
            <Link href="/shop" className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors">المتجر</Link>
            <Link href="/blog" className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors">المدونة</Link>
            <Link href="/wilayas" className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors">الولايات</Link>
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="hidden sm:flex">
              <Search className="w-5 h-5" />
            </Button>
            <CartButton />
            <Button variant="ghost" size="icon" asChild>
              <Link href="/dashboard">
                <User className="w-5 h-5" />
              </Link>
            </Button>
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}
