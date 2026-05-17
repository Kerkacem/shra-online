import { db } from '@/lib/db'
import { products, categories } from '@/lib/db/schema'
import { eq, and, desc, asc, sql } from 'drizzle-orm'
import type { Product, Category } from '@/types/shop'

export interface ProductFilters {
  category?: string
  search?: string
  minPrice?: number
  maxPrice?: number
  featured?: boolean
  active?: boolean
  tags?: string[]
  sortBy?: 'newest' | 'oldest' | 'price_asc' | 'price_desc' | 'name'
  page?: number
  limit?: number
}

export interface PaginatedResult<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export class ProductService {
  async getAll(filters: ProductFilters = {}): Promise<PaginatedResult<Product>> {
    const { category, search, minPrice, maxPrice, featured, active = true, sortBy = 'newest', page = 1, limit = 20 } = filters
    const conditions = []
    if (active) conditions.push(eq(products.isActive, true))
    if (featured) conditions.push(eq(products.isFeatured, true))
    if (category) conditions.push(eq(products.categoryId, category))
    if (search) conditions.push(sql`(${products.nameAr} ILIKE ${'%' + search + '%'} OR ${products.descriptionAr} ILIKE ${'%' + search + '%'})`)
    if (minPrice) conditions.push(sql`${products.price} >= ${minPrice}`)
    if (maxPrice) conditions.push(sql`${products.price} <= ${maxPrice}`)
    const where = conditions.length > 0 ? sql.join(conditions, sql` AND `) : undefined
    const orderBy = this.getOrderBy(sortBy)
    const offset = (page - 1) * limit
    const [dataResult, countResult] = await Promise.all([
      db.select().from(products).where(where).orderBy(...orderBy).limit(limit).offset(offset),
      db.select({ count: sql<number>`count(*)` }).from(products).where(where),
    ])
    const total = countResult[0]?.count ?? 0
    return { data: dataResult as Product[], total, page, limit, totalPages: Math.ceil(total / limit) }
  }

  async getById(id: string): Promise<Product | null> {
    const result = await db.select().from(products).where(eq(products.id, id)).limit(1)
    return (result[0] as Product) ?? null
  }

  async getBySlug(slug: string): Promise<Product | null> {
    const result = await db.select().from(products).where(eq(products.slug, slug)).limit(1)
    return (result[0] as Product) ?? null
  }

  async getFeatured(limit = 10): Promise<Product[]> {
    const result = await db.select().from(products).where(and(eq(products.isFeatured, true), eq(products.isActive, true))).orderBy(desc(products.createdAt)).limit(limit)
    return result as Product[]
  }

  async getRelated(productId: string, categoryId: string | null, limit = 4): Promise<Product[]> {
    const conditions = [eq(products.isActive, true), sql`${products.id} != ${productId}`]
    if (categoryId) conditions.push(eq(products.categoryId, categoryId))
    const result = await db.select().from(products).where(sql.join(conditions, sql` AND `)).orderBy(sql`RANDOM()`).limit(limit)
    return result as Product[]
  }

  async create(data: Partial<Product>): Promise<Product> {
    const result = await db.insert(products).values({
      slug: data.slug ?? '', nameAr: data.nameAr ?? '', nameFr: data.nameFr,
      descriptionAr: data.descriptionAr ?? '', descriptionFr: data.descriptionFr,
      categoryId: data.categoryId ?? null, price: data.price ?? '0',
      compareAtPrice: data.compareAtPrice ?? null, costPrice: data.costPrice ?? null,
      stock: data.stock ?? 0, sku: data.sku ?? null, images: data.images ?? [],
      tags: data.tags ?? [], isActive: data.isActive ?? true, isFeatured: data.isFeatured ?? false,
      weight: data.weight ?? null, seoTitle: data.seoTitle ?? null, seoDescription: data.seoDescription ?? null,
    }).returning()
    return result[0] as Product
  }

  async update(id: string, data: Partial<Product>): Promise<Product | null> {
    const result = await db.update(products).set({ ...data, updatedAt: new Date() }).where(eq(products.id, id)).returning()
    return (result[0] as Product) ?? null
  }

  async delete(id: string): Promise<boolean> {
    await db.delete(products).where(eq(products.id, id))
    return true
  }

  async updateStock(id: string, quantity: number): Promise<boolean> {
    await db.update(products).set({ stock: sql`${products.stock} - ${quantity}` }).where(eq(products.id, id))
    return true
  }

  private getOrderBy(sortBy: string) {
    switch (sortBy) {
      case 'oldest': return [asc(products.createdAt)]
      case 'price_asc': return [asc(products.price)]
      case 'price_desc': return [desc(products.price)]
      case 'name': return [asc(products.nameAr)]
      default: return [desc(products.createdAt)]
    }
  }
}

export class CategoryService {
  async getAll(): Promise<Category[]> {
    const result = await db.select().from(categories).where(eq(categories.isActive, true)).orderBy(asc(categories.sortOrder))
    return result as Category[]
  }

  async getById(id: string): Promise<Category | null> {
    const result = await db.select().from(categories).where(eq(categories.id, id)).limit(1)
    return (result[0] as Category) ?? null
  }

  async getBySlug(slug: string): Promise<Category | null> {
    const result = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1)
    return (result[0] as Category) ?? null
  }

  async create(data: Partial<Category>): Promise<Category> {
    const result = await db.insert(categories).values({
      slug: data.slug ?? '', nameAr: data.nameAr ?? '', nameFr: data.nameFr,
      descriptionAr: data.descriptionAr, icon: data.icon, image: data.image,
      isActive: data.isActive ?? true, sortOrder: data.sortOrder ?? 0,
    }).returning()
    return result[0] as Category
  }
}

export const productService = new ProductService()
export const categoryService = new CategoryService()
