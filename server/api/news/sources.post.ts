import { z } from 'zod'
import { rssSources } from '../../../db/schema'
import { useDb } from '../../utils/db'
import { fetchFeed } from '../../utils/rss'
import { generateId } from '../../../shared/utils/format'

const schema = z.object({
  name: z.string().min(1).max(100),
  url: z.string().url(),
  siteUrl: z.string().url().optional(),
  categoryId: z.string().optional(),
  description: z.string().max(500).optional()
})

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const parsed = schema.safeParse(body)
  if (!parsed.success) throw createError({ statusCode: 400, message: parsed.error.message })

  const { name, url, siteUrl, categoryId, description } = parsed.data

  // Validate that it's a real feed
  await fetchFeed(url).catch(() => {
    throw createError({ statusCode: 422, message: 'Could not fetch RSS feed from this URL' })
  })

  const db = useDb()

  const [source] = await db.insert(rssSources).values({
    id: generateId(),
    name,
    url,
    siteUrl: siteUrl || null,
    categoryId: categoryId || null,
    description: description || null
  }).returning()

  return { data: source }
})
