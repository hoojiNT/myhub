import { eq, inArray } from 'drizzle-orm'
import { articles, rssSources } from '../../../db/schema'
import { useDb } from '../../utils/db'
import { fetchFeed } from '../../utils/rss'
import { generateId } from '../../../shared/utils/format'

export default defineTask({
  meta: { name: 'news:fetch', description: 'Fetch RSS feeds and store new articles' },
  async run() {
    const db = useDb()

    const sources = await db.select().from(rssSources).where(eq(rssSources.isActive, true))

    let total = 0
    const errors: string[] = []

    await Promise.allSettled(sources.map(async (source) => {
      try {
        const items = await fetchFeed(source.url)
        if (!items.length) return

        const existingUrls = await db
          .select({ url: articles.url })
          .from(articles)
          .where(inArray(articles.url, items.map(i => i.url)))

        const existingSet = new Set(existingUrls.map(r => r.url))
        const newItems = items.filter(i => !existingSet.has(i.url))

        if (newItems.length) {
          await db.insert(articles).values(newItems.map(item => ({
            id: generateId(),
            sourceId: source.id,
            title: item.title,
            description: item.description || null,
            content: item.content || null,
            url: item.url,
            imageUrl: item.imageUrl || null,
            author: item.author || null,
            publishedAt: Math.floor(item.publishedAt.getTime() / 1000),
            categoryId: source.categoryId,
            tags: JSON.stringify(item.tags || [])
          }))).onConflictDoNothing()

          total += newItems.length
        }

        // Update lastFetchedAt
        await db.update(rssSources)
          .set({ lastFetchedAt: Math.floor(Date.now() / 1000) })
          .where(eq(rssSources.id, source.id))
      }
      catch (err) {
        errors.push(`${source.name}: ${err}`)
      }
    }))

    console.log(`[news:fetch] Added ${total} new articles. Errors: ${errors.length}`)
    if (errors.length) console.error(errors.join('\n'))

    return { result: { total, errors } }
  }
})
