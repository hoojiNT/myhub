import { eq } from 'drizzle-orm'
import { articles, rssSources } from '../../../../db/schema'
import { useDb } from '../../../utils/db'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, message: 'Missing id' })

  const db = useDb()

  const [article] = await db.select({
    id: articles.id,
    sourceId: articles.sourceId,
    sourceName: rssSources.name,
    title: articles.title,
    description: articles.description,
    content: articles.content,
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
    .where(eq(articles.id, id))
    .limit(1)

  if (!article) throw createError({ statusCode: 404, message: 'Article not found' })

  // Mark as read (fire-and-forget)
  db.update(articles).set({ isRead: true }).where(eq(articles.id, id)).catch(() => {})

  return { data: { ...article, tags: JSON.parse(article.tags || '[]') } }
})
