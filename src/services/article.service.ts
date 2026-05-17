import { db } from '@/lib/db'
import { articles } from '@/lib/db/schema'
import { eq, and, desc, sql } from 'drizzle-orm'
import type { Article } from '@/types/shop'

export interface ArticleFilters {
  category?: string
  search?: string
  tags?: string[]
  published?: boolean
  sortBy?: 'newest' | 'oldest' | 'popular'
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

export class ArticleService {
  async getAll(filters: ArticleFilters = {}): Promise<PaginatedResult<Article>> {
    const { category, search, tags, published = true, sortBy = 'newest', page = 1, limit = 10 } = filters
    const conditions = []
    if (published) conditions.push(eq(articles.isPublished, true))
    if (category) conditions.push(eq(articles.category, category))
    if (search) conditions.push(sql`(${articles.titleAr} ILIKE ${'%' + search + '%'} OR ${articles.contentAr} ILIKE ${'%' + search + '%'})`)
    if (tags?.length) conditions.push(sql`${articles.tags} && ${tags}`)
    const where = conditions.length > 0 ? sql.join(conditions, sql` AND `) : undefined
    const orderBy = sortBy === 'popular' ? desc(articles.views) : desc(articles.publishedAt ?? articles.createdAt)
    const offset = (page - 1) * limit
    const [dataResult, countResult] = await Promise.all([
      db.select().from(articles).where(where).orderBy(orderBy).limit(limit).offset(offset),
      db.select({ count: sql<number>`count(*)` }).from(articles).where(where),
    ])
    const total = countResult[0]?.count ?? 0
    return { data: dataResult as Article[], total, page, limit, totalPages: Math.ceil(total / limit) }
  }

  async getById(id: string): Promise<Article | null> {
    const result = await db.select().from(articles).where(eq(articles.id, id)).limit(1)
    return (result[0] as Article) ?? null
  }

  async getBySlug(slug: string): Promise<Article | null> {
    const result = await db.select().from(articles).where(eq(articles.slug, slug)).limit(1)
    return (result[0] as Article) ?? null
  }

  async getFeatured(limit = 3): Promise<Article[]> {
    const result = await db.select().from(articles).where(eq(articles.isPublished, true)).orderBy(desc(articles.views)).limit(limit)
    return result as Article[]
  }

  async getRelated(articleId: string, category: string | null, limit = 3): Promise<Article[]> {
    const conditions = [eq(articles.isPublished, true), sql`${articles.id} != ${articleId}`]
    if (category) conditions.push(eq(articles.category, category))
    const result = await db.select().from(articles).where(sql.join(conditions, sql` AND `)).orderBy(sql`RANDOM()`).limit(limit)
    return result as Article[]
  }

  async incrementViews(id: string): Promise<void> {
    await db.update(articles).set({ views: sql`${articles.views} + 1` }).where(eq(articles.id, id))
  }

  async create(data: Partial<Article>): Promise<Article> {
    const result = await db.insert(articles).values({
      slug: data.slug ?? '', titleAr: data.titleAr ?? '', titleFr: data.titleFr,
      contentAr: data.contentAr ?? '', contentFr: data.contentFr,
      excerptAr: data.excerptAr, coverImage: data.coverImage,
      authorId: data.authorId, category: data.category,
      tags: data.tags ?? [], seoTitle: data.seoTitle, seoDescription: data.seoDescription,
      isPublished: data.isPublished ?? false, publishedAt: data.publishedAt,
      views: data.views ?? 0,
    }).returning()
    return result[0] as Article
  }

  async update(id: string, data: Partial<Article>): Promise<Article | null> {
    const result = await db.update(articles).set({ ...data, updatedAt: new Date() }).where(eq(articles.id, id)).returning()
    return (result[0] as Article) ?? null
  }

  async delete(id: string): Promise<boolean> {
    await db.delete(articles).where(eq(articles.id, id))
    return true
  }
}

export const articleService = new ArticleService()
