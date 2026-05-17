import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { CartDrawer } from '@/components/shop/cart-drawer'
import { Header } from '@/components/layout/header'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: { default: 'شراء اون لاين - تسوق أفضل المنتجات في الجزائر', template: '%s | شراء اون لاين' },
  description: 'تسوق أفضل المنتجات بأسعار منافسة مع التوصيل لجميع ولايات الجزائر الـ 58. دفع عند الاستلام آمن وسهل.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        <Header />
        {children}
        <CartDrawer />
      </body>
    </html>
  )
}
