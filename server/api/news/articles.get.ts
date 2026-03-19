import { eq, desc, and, like, sql } from 'drizzle-orm'
import { articles, rssSources } from '../../../db/schema'
import { useDb } from '../../utils/db'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const page = Number(query.page) || 1
  const limit = Math.min(Number(query.limit) || 20, 50)
  const offset = (page - 1) * limit

  const db = useDb()

  const conditions = []
  if (query.categoryId) conditions.push(eq(articles.categoryId, String(query.categoryId)))
  if (query.sourceId) conditions.push(eq(articles.sourceId, String(query.sourceId)))
  if (query.saved === 'true') conditions.push(eq(articles.isSaved, true))
  if (query.q) conditions.push(like(articles.title, `%${query.q}%`))

  const where = conditions.length ? and(...conditions) : undefined

  const [rows, [{ count }]] = await Promise.all([
    db.select({
      id: articles.id,
      sourceId: articles.sourceId,
      sourceName: rssSources.name,
      title: articles.title,
      description: articles.description,
      url: articles.url,
      imageUrl: articles.imageUrl,
      author: articles.author,
      publishedAt: articles.publishedAt,
      categoryId: articles.categoryId,
      tags: articles.tags,
      isRead: articles.isRead,
      isSaved: articles.isSaved
    })
      .from(articles)
      .leftJoin(rssSources, eq(articles.sourceId, rssSources.id))
      .where(where)
      .orderBy(desc(articles.publishedAt))
      .limit(limit)
      .offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(articles).where(where)
  ])

  return {
    data: rows.map(r => ({ ...r, tags: JSON.parse(r.tags || '[]') })),
    meta: { page, limit, total: count, hasMore: offset + rows.length < count }
  }
})
