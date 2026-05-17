import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import { productService } from '@/services/product.service'
import { ProductDetail } from '@/components/shop/product-detail'

interface ProductPageProps { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const product = await productService.getBySlug(slug)
  if (!product) return { title: 'منتج غير موجود' }
  return {
    title: `${product.nameAr} - شراء اون لاين`,
    description: product.seoDescription ?? product.descriptionAr.substring(0, 160),
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params
  const product = await productService.getBySlug(slug)
  if (!product) notFound()
  const related = await productService.getRelated(product.id, product.categoryId)
  return <ProductDetail product={product} related={related} />
}
